"use client";

import axios, { AxiosError } from "axios";
import { format } from "date-fns";
import {
  Bell,
  Calendar,
  Download,
  ExternalLink,
  FileCheck2,
  Heart,
  ShieldCheck,
  Trash2,
  Upload,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import {
  Badge,
  Button,
  CarCardSkeleton,
  EmptyState,
  Input,
  SpotlightSurface,
  carolaToast,
} from "@/components/ui";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import { downloadBookingInvoicePdf } from "@/lib/invoice-pdf";
import { useAuth } from "@/providers/AuthProvider";
import type { AppNotification, Booking, Car, UserDocument } from "@/types";

type TabId = "bookings" | "saved" | "documents" | "notifications" | "profile";

function AccountDashboardContent() {
  const { user, refreshProfile } = useAuth();
  const searchParams = useSearchParams();
  const urlTab = (searchParams.get("tab") as TabId) || "bookings";
  const [tab, setTab] = useState<TabId>(
    ["bookings", "saved", "documents", "notifications", "profile"].includes(
      urlTab
    )
      ? urlTab
      : "bookings"
  );

  useEffect(() => {
    const nextTab = (searchParams.get("tab") as TabId) || "bookings";
    if (
      ["bookings", "saved", "documents", "notifications", "profile"].includes(
        nextTab
      )
    ) {
      setTab(nextTab);
    }
  }, [searchParams]);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [savedCars, setSavedCars] = useState<Car[]>([]);
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [licenceNumber, setLicenceNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [cloudinaryConfigMissing, setCloudinaryConfigMissing] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const loadAll = useCallback(async () => {
    if (!user?.email) return;
    setLoading(true);
    try {
      const [bookRes, savedRes, docRes, notifRes] = await Promise.allSettled([
        axios.get<{ bookings: Booking[] }>("/api/bookings"),
        axios.get<{ cars: Car[] }>("/api/saved-cars"),
        axios.get<{ documents: UserDocument[] }>("/api/documents"),
        axios.get<{ notifications: AppNotification[] }>("/api/notifications"),
      ]);

      if (bookRes.status === "fulfilled") {
        setBookings(bookRes.value.data.bookings || []);
      }
      if (savedRes.status === "fulfilled") {
        setSavedCars(savedRes.value.data.cars || []);
      }
      if (docRes.status === "fulfilled") {
        setDocuments(docRes.value.data.documents || []);
      }
      if (notifRes.status === "fulfilled") {
        setNotifications(notifRes.value.data.notifications || []);
      }
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const { upcomingBookings, pastBookings } = useMemo(() => {
    const now = Date.now();
    const upcoming: Booking[] = [];
    const past: Booking[] = [];
    for (const b of bookings) {
      const tStatus = String(b.timelineStatus || b.status || "").toLowerCase();
      const endTime = new Date(String(b.returnAt || b.endDate || "")).getTime();
      if (
        ["returned", "completed", "cancelled", "canceled"].includes(tStatus) ||
        (Number.isFinite(endTime) && endTime < now)
      ) {
        past.push(b);
      } else {
        upcoming.push(b);
      }
    }
    return { upcomingBookings: upcoming, pastBookings: past };
  }, [bookings]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await axios.patch("/api/auth/profile", {
        displayName: displayName.trim(),
        phone: phone.trim(),
      });
      await refreshProfile();
      carolaToast.success("Client profile updated");
    } catch {
      carolaToast.error("Could not update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadLicence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docFile || !licenceNumber.trim() || !expiryDate.trim()) {
      carolaToast.error("Enter licence number, expiry date, and choose a file.");
      return;
    }

    setUploadingDoc(true);
    setCloudinaryConfigMissing(false);
    try {
      const signRes = await axios.post<{
        cloudName: string;
        apiKey: string;
        timestamp: number;
        signature: string;
        folder: string;
        type: string;
      }>("/api/documents/sign");

      const { cloudName, apiKey, timestamp, signature, folder, type } =
        signRes.data;

      const formData = new FormData();
      formData.append("file", docFile);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("signature", signature);
      formData.append("folder", folder);
      formData.append("type", type);

      const cloudRes = await axios.post<{
        public_id: string;
        format?: string;
        resource_type?: string;
      }>(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        formData
      );

      await axios.post("/api/documents", {
        docType: "driving_licence",
        licenceNumber: licenceNumber.trim(),
        expiryDate: expiryDate.trim(),
        publicId: cloudRes.data.public_id,
        format: cloudRes.data.format,
        resourceType: cloudRes.data.resource_type,
      });

      carolaToast.success("Driving licence uploaded privately");
      setLicenceNumber("");
      setExpiryDate("");
      setDocFile(null);
      await loadAll();
    } catch (err) {
      const axiosErr = err as AxiosError<{ code?: string; message?: string }>;
      if (axiosErr.response?.status === 503) {
        setCloudinaryConfigMissing(true);
      }
      carolaToast.error(
        axiosErr.response?.data?.message || "Private upload failed"
      );
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleViewPrivateDoc = async (docId: string) => {
    try {
      const { data } = await axios.get<{ url: string }>(
        `/api/documents/${docId}/view`
      );
      if (data.url) {
        window.open(data.url, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      carolaToast.error(
        axiosErr.response?.data?.message || "Could not authorize document view"
      );
    }
  };

  const handleToggleSavedCar = async (carId: string) => {
    try {
      const { data } = await axios.post<{ cars: Car[] }>("/api/saved-cars", {
        carId,
      });
      setSavedCars(data.cars || []);
      carolaToast.success("Saved vehicles updated");
    } catch {
      carolaToast.error("Could not update saved fleet");
    }
  };

  const handleMarkNotificationsRead = async (id?: string) => {
    try {
      await axios.patch("/api/notifications", id ? { id } : { markAll: true });
      setNotifications((prev) =>
        prev.map((n) => (!id || n._id === id ? { ...n, read: true } : n))
      );
    } catch {
      // ignore
    }
  };

  const tabs: { id: TabId; label: string; icon: typeof Calendar; badge?: number }[] = [
    { id: "bookings", label: "Bookings", icon: Calendar, badge: upcomingBookings.length },
    { id: "saved", label: "Saved Fleet", icon: Heart, badge: savedCars.length },
    { id: "documents", label: "Licence Vault", icon: FileCheck2, badge: documents.length },
    { id: "notifications", label: "Notifications", icon: Bell, badge: unreadCount },
    { id: "profile", label: "Profile", icon: UserIcon },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Header & Client KPI Overview Strip */}
      <div className="border border-hairline bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
                Client Atelier
              </span>
              {user?.role && (
                <Badge variant="neutral">Role: {user.role}</Badge>
              )}
            </div>
            <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
              {user?.displayName || "Member Dashboard"}
            </h1>
            <p className="mt-1 font-mono text-xs text-muted">{user?.email}</p>
          </div>

          <div className="flex flex-wrap gap-3">
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="border border-ember px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ember-text hover:bg-ember/10"
              >
                Open Admin Control Room
              </Link>
            )}
            <Link
              href="/fleet"
              className="bg-ember px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
            >
              Reserve New Vehicle
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-hairline pt-6 lg:grid-cols-4">
          {[
            { label: "Upcoming Trips", value: upcomingBookings.length, hint: "Active & scheduled" },
            { label: "Total Reservations", value: bookings.length, hint: "Lifetime dossier" },
            { label: "Saved Vehicles", value: savedCars.length, hint: "Ready to reserve" },
            {
              label: "Licence Status",
              value: documents.length > 0 ? "Uploaded" : "Pending",
              hint: documents.length > 0 ? `${documents.length} file(s) on vault` : "Upload in Licence Vault",
            },
          ].map((kpi) => (
            <SpotlightSurface
              key={kpi.label}
              size={240}
              className="border border-hairline bg-canvas p-4"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                {kpi.label}
              </div>
              <div className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-ink">
                {kpi.value}
              </div>
              <div className="mt-0.5 text-[11px] text-silver">{kpi.hint}</div>
            </SpotlightSurface>
          ))}
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-hairline pt-5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? "border-ember bg-ember text-white"
                    : "border-hairline bg-canvas text-silver hover:border-border-strong hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.label}</span>
                {typeof t.badge === "number" && t.badge > 0 && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] ${
                      active ? "bg-black/25 text-white" : "bg-inset text-ink"
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="py-6">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            <CarCardSkeleton />
            <CarCardSkeleton />
          </div>
        ) : (
          <>
            {tab === "bookings" && (
              <div className="space-y-10">
                <div>
                  <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                    Upcoming &amp; Active Reservations ({upcomingBookings.length})
                  </h2>
                  {upcomingBookings.length === 0 ? (
                    <div className="mt-4">
                      <EmptyState
                        title="No upcoming reservations"
                        description="Browse our atelier fleet to schedule your next trip."
                        action={
                          <Link
                            href="/fleet"
                            className="bg-ember px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-white"
                          >
                            Browse Fleet
                          </Link>
                        }
                      />
                    </div>
                  ) : (
                    <div className="mt-4 divide-y divide-hairline border border-hairline bg-surface">
                      {upcomingBookings.map((b) => (
                        <BookingRow key={b._id} booking={b} />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                    Past &amp; Completed Rentals ({pastBookings.length})
                  </h2>
                  {pastBookings.length === 0 ? (
                    <p className="mt-3 text-xs text-muted">
                      Completed or cancelled rentals will appear here alongside PDF invoices and post-trip review eligibility.
                    </p>
                  ) : (
                    <div className="mt-4 divide-y divide-hairline border border-hairline bg-surface">
                      {pastBookings.map((b) => (
                        <BookingRow key={b._id} booking={b} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "saved" && (
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                    Saved Fleet ({savedCars.length})
                  </h2>
                  <Link
                    href="/compare"
                    className="font-mono text-xs uppercase tracking-[0.12em] text-ember-text hover:underline"
                  >
                    Open Side-by-Side Comparison →
                  </Link>
                </div>

                {savedCars.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState
                      title="No saved vehicles yet"
                      description="Tap the Save button on any car card or dossier to bookmark it here."
                    />
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {savedCars.map((car) => (
                      <div
                        key={car._id}
                        className="border border-hairline bg-surface"
                      >
                        <div className="aspect-[16/10] bg-inset">
                          <img
                            src={normalizeCarImage(car.images?.[0])}
                            alt={car.carModel}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="p-5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-display text-2xl text-ink">
                                {car.carModel}
                              </h3>
                              <p className="font-mono text-xs text-silver">
                                {formatCurrency(parsePrice(car.dailyRentalPrice))}
                                /day
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleToggleSavedCar(car._id)}
                              aria-label={`Remove ${car.carModel} from saved`}
                              className="border border-hairline p-2 text-silver hover:text-ember-text"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          <div className="mt-4 grid grid-cols-2 gap-2">
                            <Link
                              href={`/fleet/${car._id}`}
                              className="border border-hairline py-2 text-center font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:border-border-strong"
                            >
                              Dossier
                            </Link>
                            <Link
                              href={`/book/${car._id}`}
                              className="bg-ember py-2 text-center font-mono text-[11px] uppercase tracking-[0.1em] text-white hover:bg-ember-hover"
                            >
                              Book
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "documents" && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="border border-hairline bg-surface p-6 lg:col-span-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Private Authenticated Vault</span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl text-ink">
                    Upload Driving Licence
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-silver">
                    Licences are uploaded using server-signed authenticated Cloudinary permissions — accessible only to you and verified Carola administrators.
                  </p>

                  {cloudinaryConfigMissing && (
                    <div className="mt-4 border border-status-warning/40 bg-canvas p-3 text-xs text-silver">
                      Add <code>CLOUDINARY_API_KEY</code> and{" "}
                      <code>CLOUDINARY_API_SECRET</code> to{" "}
                      <code>.env.local</code> to enable private authenticated uploads.
                    </div>
                  )}

                  <form onSubmit={handleUploadLicence} className="mt-6 space-y-4">
                    <Input
                      label="Licence Number"
                      value={licenceNumber}
                      onChange={(e) => setLicenceNumber(e.target.value)}
                      placeholder="DL-2025-88412"
                      required
                    />
                    <Input
                      label="Expiry Date"
                      type="date"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      required
                    />
                    <div>
                      <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                        Licence Front Scan / PDF
                      </label>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                        className="w-full border border-hairline bg-canvas px-3 py-2 text-xs text-silver"
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="primary"
                      loading={uploadingDoc}
                      className="w-full"
                    >
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      <span>Upload Privately</span>
                    </Button>
                  </form>
                </div>

                <div className="lg:col-span-7">
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                    Uploaded Documents ({documents.length})
                  </h3>
                  {documents.length === 0 ? (
                    <div className="mt-4">
                      <EmptyState
                        title="No licences uploaded"
                        description="Upload a driving licence once to speed up vehicle handovers across all hubs."
                      />
                    </div>
                  ) : (
                    <div className="mt-4 divide-y divide-hairline border border-hairline bg-surface">
                      {documents.map((doc) => (
                        <div
                          key={doc._id}
                          className="flex flex-wrap items-center justify-between gap-4 p-5"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-medium text-ink">
                                {doc.licenceNumber || "Driving Licence"}
                              </span>
                              <Badge
                                variant={
                                  doc.verificationStatus === "verified"
                                    ? "available"
                                    : doc.verificationStatus === "rejected"
                                      ? "unavailable"
                                      : "maintenance"
                                }
                              >
                                {doc.verificationStatus}
                              </Badge>
                            </div>
                            <p className="mt-1 font-mono text-xs text-muted">
                              Expires {doc.expiryDate} · Uploaded{" "}
                              {format(new Date(doc.createdAt), "MMM d, yyyy")}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => void handleViewPrivateDoc(doc._id)}
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Signed View</span>
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "notifications" && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                    Notifications ({notifications.length})
                  </h2>
                  {unreadCount > 0 && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => void handleMarkNotificationsRead()}
                    >
                      Mark All Read
                    </Button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="mt-4">
                    <EmptyState
                      title="All caught up"
                      description="Reservation confirmations, status timeline updates, and receipts appear here."
                    />
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-hairline border border-hairline bg-surface">
                    {notifications.map((n) => (
                      <div
                        key={n._id}
                        className={`flex flex-wrap items-center justify-between gap-4 p-5 ${
                          n.read ? "opacity-75" : ""
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            {!n.read && (
                              <span className="h-2 w-2 rounded-full bg-ember" />
                            )}
                            <span className="text-sm font-medium text-ink">
                              {n.title}
                            </span>
                            <Badge variant="neutral">{n.type}</Badge>
                          </div>
                          <p className="mt-1 text-xs text-silver">{n.message}</p>
                          <span className="mt-1 block font-mono text-[10px] text-muted">
                            {format(new Date(n.createdAt), "MMM d, yyyy · HH:mm")}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {n.href && (
                            <Link
                              href={n.href}
                              onClick={() => void handleMarkNotificationsRead(n._id)}
                              className="border border-hairline px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:border-border-strong"
                            >
                              Open
                            </Link>
                          )}
                          {!n.read && (
                            <button
                              type="button"
                              onClick={() => void handleMarkNotificationsRead(n._id)}
                              className="font-mono text-[11px] text-muted hover:text-ink"
                            >
                              Dismiss
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "profile" && (
              <div className="max-w-xl border border-hairline bg-surface p-6 sm:p-8">
                <h2 className="font-display text-3xl text-ink">
                  Client Profile Settings
                </h2>
                <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
                  <Input
                    label="Account Email"
                    value={user?.email || ""}
                    disabled
                  />
                  <Input
                    label="Display Name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your full name"
                  />
                  <Input
                    label="Phone / WhatsApp"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    loading={savingProfile}
                  >
                    Save Profile
                  </Button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function BookingRow({ booking }: { booking: Booking }) {
  const code =
    booking.bookingCode || `CRL-${booking._id.slice(-6).toUpperCase()}`;
  const pickupStr = booking.pickupAt || booking.startDate;
  const returnStr = booking.returnAt || booking.endDate;
  const total = booking.pricing
    ? booking.pricing.totalAmount
    : parsePrice(booking.dailyRentalPrice);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="flex items-center gap-4">
        <div className="h-16 w-24 shrink-0 overflow-hidden bg-inset">
          <img
            src={normalizeCarImage(booking.image)}
            alt={booking.carModel}
            className="h-full w-full object-cover"
          />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-ember-text">{code}</span>
            <Badge
              variant={
                String(booking.timelineStatus || booking.status).toLowerCase() ===
                  "cancelled" ||
                String(booking.status).toLowerCase() === "canceled"
                  ? "unavailable"
                  : "available"
              }
            >
              {String(booking.timelineStatus || booking.status).toUpperCase()}
            </Badge>
            {booking.paymentStatus && (
              <Badge variant="neutral">
                {String(booking.paymentStatus).toUpperCase()}
              </Badge>
            )}
          </div>
          <h3 className="mt-1 font-display text-2xl text-ink">
            {booking.carModel}
          </h3>
          <p className="font-mono text-xs text-muted">
            {pickupStr ? format(new Date(pickupStr), "MMM d, yyyy") : "—"} →{" "}
            {returnStr ? format(new Date(returnStr), "MMM d, yyyy") : "—"} ·{" "}
            {formatCurrency(total, { decimals: 2 })}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => downloadBookingInvoicePdf(booking)}
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Invoice PDF</span>
        </Button>
        <Link
          href={`/account/bookings/${booking._id}`}
          className="bg-ember px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
        >
          Manage &amp; Track
        </Link>
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <PrivateRoute>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1440px] border-x border-hairline px-4 py-12 sm:px-8">
            <CarCardSkeleton />
          </div>
        }
      >
        <AccountDashboardContent />
      </Suspense>
    </PrivateRoute>
  );
}
