"use client";

import { Loader2, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  CAR_PAINT_PRESETS,
  createAutomotiveStudioEnv,
  createShowroomFloor,
  disposeObject3D,
  loadRealisticFerrari,
  type CarPaintId,
  type LoadedFerrariCar,
} from "@/lib/three-car-studio";

interface Orbit3DViewerProps {
  posterSrc: string;
  alt: string;
}

/**
 * Interactive 360° OrbitControls showroom viewer powered by Three.js + Draco ferrari.glb.
 */
export default function Orbit3DViewer({ posterSrc, alt }: Orbit3DViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const resetRef = useRef<(() => void) | null>(null);
  const carRef = useRef<LoadedFerrariCar | null>(null);
  const [paintId, setPaintId] = useState<CarPaintId>("titanium");
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">(
    "loading"
  );

  const handleSelectPaint = (nextId: CarPaintId) => {
    setPaintId(nextId);
    carRef.current?.setPaint(nextId);
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const testCanvas = document.createElement("canvas");
    const hasWebGL = Boolean(
      testCanvas.getContext("webgl2") || testCanvas.getContext("webgl")
    );

    if (prefersReduced || !hasWebGL) {
      setStatus("fallback");
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    const mountViewer = async () => {
      const host = hostRef.current;
      if (!host || cancelled) return;

      try {
        const [THREE, { OrbitControls }] = await Promise.all([
          import("three"),
          import("three/examples/jsm/controls/OrbitControls.js"),
        ]);

        if (cancelled) return;

        const w = host.clientWidth || 900;
        const h = host.clientHeight || 480;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        host.innerHTML = "";
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const studioEnv = createAutomotiveStudioEnv(THREE, renderer);
        scene.environment = studioEnv.envMap;

        const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
        camera.position.set(3.4, 1.35, 4.45);

        const ambient = new THREE.AmbientLight(0xf4f2ee, 0.28);
        scene.add(ambient);

        const key = new THREE.DirectionalLight(0xfffaf2, 1.9);
        key.position.set(3, 6, 4);
        scene.add(key);

        const fill = new THREE.DirectionalLight(0xc8d8ff, 0.7);
        fill.position.set(-4.5, 2.5, 2.5);
        scene.add(fill);

        const rim = new THREE.DirectionalLight(0xc8452d, 0.75);
        rim.position.set(-4, 2, -4);
        scene.add(rim);

        const floor = createShowroomFloor(THREE);
        scene.add(floor);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.enablePan = false;
        controls.minDistance = 2.9;
        controls.maxDistance = 7.4;
        controls.maxPolarAngle = Math.PI / 2 - 0.04;
        controls.target.set(0, 0.48, 0);

        resetRef.current = () => {
          camera.position.set(3.4, 1.35, 4.45);
          controls.target.set(0, 0.48, 0);
          controls.update();
        };

        const loadedCar = await loadRealisticFerrari(THREE, {
          paintId: "titanium",
        });

        if (cancelled) {
          loadedCar.dispose();
          disposeObject3D(floor);
          studioEnv.dispose();
          controls.dispose();
          renderer.dispose();
          return;
        }

        const box = new THREE.Box3().setFromObject(loadedCar.carGroup);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 3.9 / maxDim;
        loadedCar.carGroup.scale.setScalar(scale);

        carRef.current = loadedCar;
        scene.add(loadedCar.carGroup);
        setStatus("ready");

        let rafId = 0;
        const animate = () => {
          if (cancelled) return;
          controls.update();
          renderer.render(scene, camera);
          rafId = window.requestAnimationFrame(animate);
        };
        animate();

        const onResize = () => {
          if (!host) return;
          const nw = host.clientWidth || 900;
          const nh = host.clientHeight || 480;
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        };
        window.addEventListener("resize", onResize);

        cleanup = () => {
          window.cancelAnimationFrame(rafId);
          window.removeEventListener("resize", onResize);
          controls.dispose();
          carRef.current = null;
          loadedCar.dispose();
          disposeObject3D(floor);
          studioEnv.dispose();
          renderer.dispose();
          host.innerHTML = "";
        };
      } catch {
        if (!cancelled) setStatus("fallback");
      }
    };

    void mountViewer();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#090A0C]">
      {status !== "ready" && (
        <img
          src={posterSrc}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      <div ref={hostRef} className="relative z-10 h-full w-full" />

      <div className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex flex-wrap items-center justify-between gap-2">
        <span className="border border-[#2A2E37] bg-[#121418]/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C8CDD6] backdrop-blur-md">
          {status === "loading" ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              Loading 360° Studio Model
            </span>
          ) : status === "ready" ? (
            "Drag to Orbit · Scroll to Zoom"
          ) : (
            "Studio High-Resolution Preview"
          )}
        </span>

        {status === "ready" && (
          <div className="pointer-events-auto flex items-center gap-2">
            <div
              role="group"
              aria-label="Vehicle paint finish"
              className="inline-flex items-center gap-1.5 border border-[#2A2E37] bg-[#121418]/90 px-2.5 py-1.5 backdrop-blur-md"
            >
              {CAR_PAINT_PRESETS.map((preset) => {
                const selected = paintId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPaint(preset.id)}
                    title={preset.label}
                    aria-label={`${preset.label} paint finish`}
                    aria-pressed={selected}
                    className={`h-3.5 w-3.5 rounded-full border transition-transform hover:scale-110 ${
                      selected
                        ? "scale-110 border-[#F4F2EE] ring-1 ring-ember ring-offset-1 ring-offset-[#121418]"
                        : "border-white/25"
                    }`}
                    style={{ backgroundColor: preset.swatch }}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => resetRef.current?.()}
              className="inline-flex items-center gap-1.5 border border-[#2A2E37] bg-[#121418]/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4F2EE] backdrop-blur-md transition-colors hover:border-ember"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset Camera</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
