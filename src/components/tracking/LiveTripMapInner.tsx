"use client";

import axios from "axios";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Lock, Navigation, Play, Radio, Square } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Badge, Button, carolaToast } from "@/components/ui";
import { useAuth } from "@/providers/AuthProvider";
import type { DriverLocationPoint } from "@/types";

const DEMO_CORRIDOR_WAYPOINTS: { lat: number; lng: number; label: string }[] = [
  { lat: 23.7925, lng: 90.4078, label: "Gulshan 2 Flagship Lounge" },
  { lat: 23.8012, lng: 90.4041, label: "Banani Diplomatic Avenue" },
  { lat: 23.8135, lng: 90.4018, label: "Kurmitola Expressway" },
  { lat: 23.8294, lng: 90.3991, label: "Khilkhet Interchange" },
  { lat: 23.8434, lng: 90.4029, label: "Hazrat Shahjalal VIP Curb" },
];

interface TrackingApiResponse {
  trackingActive: boolean;
  timelineStatus: string;
  message?: string;
  latest: DriverLocationPoint | null;
  points: DriverLocationPoint[];
}

export default function LiveTripMapInner({
  bookingId,
  timelineStatus,
}: {
  bookingId: string;
  timelineStatus?: string;
}) {
  const { user } = useAuth();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);

  const [trackingState, setTrackingState] = useState<TrackingApiResponse | null>(
    null
  );
  const [demoPreviewActive, setDemoPreviewActive] = useState(false);
  const [demoStep, setDemoStep] = useState(0);
  const [gpsWatchId, setGpsWatchId] = useState<number | null>(null);

  const isTripActive =
    timelineStatus === "picked_up" || timelineStatus === "on_trip";
  const canBroadcastRealGps =
    user?.role === "admin" || user?.role === "driver";

  const fetchTracking = useCallback(async () => {
    try {
      const { data } = await axios.get<TrackingApiResponse>(
        `/api/tracking/${bookingId}`
      );
      setTrackingState(data);
    } catch {
      // ignore background poll failures
    }
  }, [bookingId]);

  useEffect(() => {
    void fetchTracking();
    if (!isTripActive) return;
    const id = window.setInterval(() => {
      void fetchTracking();
    }, 6000);
    return () => window.clearInterval(id);
  }, [fetchTracking, isTripActive]);

  // Demo telemetry simulation interval
  useEffect(() => {
    if (!demoPreviewActive) return;
    const id = window.setInterval(() => {
      setDemoStep((prev) => {
        const next = (prev + 1) % DEMO_CORRIDOR_WAYPOINTS.length;
        const wp = DEMO_CORRIDOR_WAYPOINTS[next];
        if (isTripActive) {
          void axios
            .post(`/api/tracking/${bookingId}`, {
              lat: wp.lat,
              lng: wp.lng,
              speedKmh: 42 + next * 5,
              label: `DEMO · ${wp.label}`,
              isDemo: true,
            })
            .then(() => fetchTracking())
            .catch(() => {});
        }
        return next;
      });
    }, 2500);
    return () => window.clearInterval(id);
  }, [demoPreviewActive, isTripActive, bookingId, fetchTracking]);

  const activePoint: DriverLocationPoint | null = useMemo(() => {
    if (trackingState?.latest) return trackingState.latest;
    if (demoPreviewActive) {
      const wp = DEMO_CORRIDOR_WAYPOINTS[demoStep];
      return {
        bookingId,
        lat: wp.lat,
        lng: wp.lng,
        speedKmh: 46,
        label: `DEMO SIMULATION · ${wp.label}`,
        isDemo: true,
        recordedAt: new Date().toISOString(),
      };
    }
    return null;
  }, [trackingState?.latest, demoPreviewActive, demoStep, bookingId]);

  const activeTrail: [number, number][] = useMemo(() => {
    if (trackingState?.points && trackingState.points.length > 0) {
      return trackingState.points.map((p) => [p.lat, p.lng]);
    }
    if (demoPreviewActive) {
      return DEMO_CORRIDOR_WAYPOINTS.slice(0, demoStep + 1).map((w) => [
        w.lat,
        w.lng,
      ]);
    }
    return [];
  }, [trackingState?.points, demoPreviewActive, demoStep]);

  // Initialize Leaflet map instance
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = [23.8103, 90.4125];
    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: 13,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      polylineRef.current = null;
    };
  }, []);

  // Update marker and route polyline when telemetry updates
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    if (activeTrail.length > 1) {
      polylineRef.current = L.polyline(activeTrail, {
        color: "#C8452D",
        weight: 3,
      }).addTo(map);
    }

    if (activePoint) {
      const icon = L.divIcon({
        className: "carola-map-pin",
        html: `<div style="width:16px;height:16px;border-radius:9999px;background:#C8452D;border:3px solid #F4F2EE;box-shadow:0 0 12px rgba(200,69,45,0.8);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      if (!markerRef.current) {
        markerRef.current = L.marker([activePoint.lat, activePoint.lng], {
          icon,
        }).addTo(map);
      } else {
        markerRef.current.setLatLng([activePoint.lat, activePoint.lng]);
      }
      map.panTo([activePoint.lat, activePoint.lng], { animate: true });
    }
  }, [activePoint, activeTrail]);

  const startDeviceGps = () => {
    if (!("geolocation" in navigator)) {
      carolaToast.error("Browser Geolocation API is not supported on this device.");
      return;
    }
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        void axios
          .post(`/api/tracking/${bookingId}`, {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            heading: pos.coords.heading ?? 0,
            speedKmh: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : 0,
            label: "Live Driver Phone GPS",
            isDemo: false,
          })
          .then(() => fetchTracking())
          .catch(() => {});
      },
      () => {
        carolaToast.error("Location permission declined. Use Demo Simulation instead.");
        setGpsWatchId(null);
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    setGpsWatchId(id);
    carolaToast.success("Live GPS transmission started");
  };

  const stopDeviceGps = () => {
    if (gpsWatchId !== null) {
      navigator.geolocation.clearWatch(gpsWatchId);
      setGpsWatchId(null);
    }
  };

  return (
    <section className="border border-hairline bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text">
              OpenStreetMap Telemetry
            </span>
            {activePoint?.isDemo && (
              <Badge variant="maintenance">DEMO GPS SIMULATION</Badge>
            )}
            {isTripActive && !activePoint?.isDemo && activePoint && (
              <Badge variant="available" dot>
                LIVE DRIVER GPS
              </Badge>
            )}
          </div>
          <h2 className="mt-1 font-display text-2xl text-ink">
            Live Trip Location Map
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {isTripActive && canBroadcastRealGps && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={gpsWatchId === null ? startDeviceGps : stopDeviceGps}
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {gpsWatchId === null ? "Share Driver Phone GPS" : "Stop GPS"}
              </span>
            </Button>
          )}
          <Button
            type="button"
            variant={demoPreviewActive ? "danger" : "primary"}
            size="sm"
            onClick={() => setDemoPreviewActive((v) => !v)}
          >
            {demoPreviewActive ? (
              <>
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Stop Demo Simulation</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Run Demo GPS Simulation</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {!isTripActive && (
        <div className="mt-4 flex items-start gap-2.5 border border-hairline bg-canvas p-3 text-xs text-silver">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-ember-text" aria-hidden="true" />
          <span>
            Privacy gate active: live driver coordinates are shared strictly with the booking&apos;s customer and admins only while status is{" "}
            <strong className="text-ink">Picked Up</strong> or{" "}
            <strong className="text-ink">On Trip</strong>. You may toggle the clearly labelled{" "}
            <strong className="text-ink">Demo GPS Simulation</strong> above to preview the OpenStreetMap corridor without hardware GPS.
          </span>
        </div>
      )}

      <div className="relative mt-4 h-80 w-full overflow-hidden border border-hairline bg-[#090A0C]">
        <div ref={mapContainerRef} className="h-full w-full" />
        {activePoint && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-[400] border border-hairline bg-surface/95 px-3 py-2 font-mono text-[11px] text-ink shadow-lg">
            <div className="flex items-center gap-1.5 text-ember-text">
              <Radio className="h-3 w-3" aria-hidden="true" />
              <span>{activePoint.label || "Active Telemetry"}</span>
            </div>
            <div className="mt-0.5 text-silver">
              {activePoint.lat.toFixed(4)}, {activePoint.lng.toFixed(4)} ·{" "}
              {activePoint.speedKmh ?? 0} km/h
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
