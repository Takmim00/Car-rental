"use client";

import axios, { AxiosError } from "axios";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from "chart.js";
import { format } from "date-fns";
import {
  BarChart3,
  CalendarClock,
  Car as CarIcon,
  CreditCard,
  Download,
  Plus,
  ShieldAlert,
  Tag,
  Trash2,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import PrivateRoute from "@/components/PrivateRoute";
import {
  Badge,
  Button,
  CarCardSkeleton,
  EmptyState,
  Input,
  Modal,
  SelectField,
  carolaToast,
} from "@/components/ui";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { useTheme } from "@/providers/ThemeProvider";
import type {
  Booking,
  BookingTimelineStatus,
  Car,
  CouponRecord,
  PaymentRecord,
  UserDocument,
} from "@/types";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

type AdminTab =
  | "overview"
  | "fleet"
  | "bookings"
  | "customers"
  | "payments"
  | "coupons";

interface OverviewData {
  kpis: {
    totalRevenue: number;
    totalBookings: number;
    totalCars: number;
    totalCustomers: number;
    activeTrips: number;
    fleetUtilisationPct: number;
    paidTransactions: number;
  };
  monthlyRevenue: { label: string; revenue: number; bookings: number }[];
  statusBreakdown: Record<string, number>;
}

interface AdminCustomerRow {
  _id: string;
  email: string;
  displayName?: string;
  role: "customer" | "admin" | "driver" | "host";
  phone?: string;
  bookingsCount: number;
}

const TIMELINE_OPTIONS: { label: string; value: BookingTimelineStatus }[] = [
  { label: "Requested", value: "requested" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Picked Up", value: "picked_up" },
  { label: "On Trip", value: "on_trip" },
  { label: "Returned", value: "returned" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

function AdminDashboardContent() {
  const { user, loading: authLoading } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [tab, setTab] = useState<AdminTab>("overview");
  const [loading, setLoading] = useState(true);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [documents, setDocuments] = useState<UserDocument[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);

  // New Car Modal
  const [carModalOpen, setCarModalOpen] = useState(false);
  const [newCarModel, setNewCarModel] = useState("");
  const [newCarPrice, setNewCarPrice] = useState("240");
  const [newCarLocation, setNewCarLocation] = useState("Gulshan, Dhaka");
  const [newCarCategory, setNewCarCategory] = useState("Grand Tourer");

  // Maintenance Modal
  const [maintCar, setMaintCar] = useState<Car | null>(null);
  const [mwStart, setMwStart] = useState("");
  const [mwEnd, setMwEnd] = useState("");
  const [mwReason, setMwReason] = useState("Scheduled Brake & Tyre Service");

  // Coupon Form
  const [couponCode, setCouponCode] = useState("");
  const [couponType, setCouponType] = useState<"percent" | "fixed">("percent");
  const [couponValue, setCouponValue] = useState("10");

  const isAdmin = user?.role === "admin";

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [ovRes, carRes, bkRes, custRes, payRes, coupRes] =
        await Promise.allSettled([
          axios.get<OverviewData>("/api/admin/overview"),
          axios.get<{ cars: Car[] }>("/api/admin/cars"),
          axios.get<{ bookings: Booking[] }>("/api/admin/bookings"),
          axios.get<{
            customers: AdminCustomerRow[];
            documents: UserDocument[];
          }>("/api/admin/customers"),
          axios.get<{ payments: PaymentRecord[] }>("/api/admin/payments"),
          axios.get<{ coupons: CouponRecord[] }>("/api/admin/coupons"),
        ]);

      if (ovRes.status === "fulfilled") setOverview(ovRes.value.data);
      if (carRes.status === "fulfilled") setCars(carRes.value.data.cars || []);
      if (bkRes.status === "fulfilled")
        setBookings(bkRes.value.data.bookings || []);
      if (custRes.status === "fulfilled") {
        setCustomers(custRes.value.data.customers || []);
        setDocuments(custRes.value.data.documents || []);
      }
      if (payRes.status === "fulfilled")
        setPayments(payRes.value.data.payments || []);
      if (coupRes.status === "fulfilled")
        setCoupons(coupRes.value.data.coupons || []);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading) {
      void loadAdminData();
    }
  }, [authLoading, loadAdminData]);

  const handleCreateCar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("/api/admin/cars", {
        carModel: newCarModel,
        dailyRentalPrice: Number(newCarPrice),
        location: newCarLocation,
        category: newCarCategory,
      });
      carolaToast.success("Vehicle added to fleet");
      setCarModalOpen(false);
      setNewCarModel("");
      await loadAdminData();
    } catch {
      carolaToast.error("Could not create vehicle");
    }
  };

  const handleToggleCarVisibility = async (car: Car) => {
    const nextVis = car.visibility === "hidden" ? "active" : "hidden";
    try {
      await axios.patch(`/api/admin/cars/${car._id}`, { visibility: nextVis });
      carolaToast.success(`Visibility set to ${nextVis}`);
      await loadAdminData();
    } catch {
      carolaToast.error("Failed to update visibility");
    }
  };

  const handleDeleteCar = async (id: string) => {
    try {
      await axios.delete(`/api/admin/cars/${id}`);
      carolaToast.success("Vehicle removed");
      await loadAdminData();
    } catch {
      carolaToast.error("Failed to delete vehicle");
    }
  };

  const handleAddMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintCar || !mwStart || !mwEnd) return;
    try {
      const { data } = await axios.patch<{ car: Car }>(
        `/api/admin/cars/${maintCar._id}`,
        {
          addMaintenanceWindow: {
            startDate: new Date(mwStart).toISOString(),
            endDate: new Date(mwEnd).toISOString(),
            reason: mwReason,
          },
        }
      );
      setMaintCar(data.car);
      setMwStart("");
      setMwEnd("");
      carolaToast.success("Maintenance block added");
      await loadAdminData();
    } catch {
      carolaToast.error("Failed to schedule maintenance");
    }
  };

  const handleRemoveMaintenance = async (carId: string, mwId: string) => {
    try {
      const { data } = await axios.patch<{ car: Car }>(
        `/api/admin/cars/${carId}`,
        { removeMaintenanceId: mwId }
      );
      setMaintCar(data.car);
      await loadAdminData();
    } catch {
      carolaToast.error("Failed to remove maintenance block");
    }
  };

  const handleUpdateBookingStatus = async (
    bookingId: string,
    timelineStatus: BookingTimelineStatus
  ) => {
    try {
      await axios.patch(`/api/admin/bookings/${bookingId}`, { timelineStatus });
      carolaToast.success(`Booking status -> ${timelineStatus}`);
      await loadAdminData();
    } catch {
      carolaToast.error("Failed to update booking status");
    }
  };

  const handleRoleChange = async (
    email: string,
    role: "customer" | "admin" | "driver" | "host"
  ) => {
    try {
      await axios.patch("/api/admin/customers", {
        action: "setRole",
        email,
        role,
      });
      carolaToast.success(`${email} role set to ${role}`);
      await loadAdminData();
    } catch {
      carolaToast.error("Failed to change role");
    }
  };

  const handleVerifyDocument = async (
    documentId: string,
    verificationStatus: "verified" | "rejected"
  ) => {
    try {
      await axios.patch("/api/admin/customers", {
        action: "verifyDocument",
        documentId,
        verificationStatus,
      });
      carolaToast.success(`Document marked ${verificationStatus}`);
      await loadAdminData();
    } catch {
      carolaToast.error("Failed to update document verification");
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post("/api/admin/coupons", {
        code: couponCode.trim().toUpperCase(),
        discountType: couponType,
        value: Number(couponValue),
      });
      carolaToast.success("Promo coupon published");
      setCouponCode("");
      await loadAdminData();
    } catch {
      carolaToast.error("Could not create coupon");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      await axios.delete(`/api/admin/coupons?id=${id}`);
      carolaToast.success("Coupon removed");
      await loadAdminData();
    } catch {
      carolaToast.error("Could not delete coupon");
    }
  };

  const handleRefundPayment = async (bookingId: string) => {
    try {
      await axios.post("/api/admin/payments/refund", {
        bookingId,
        reason: "Admin concierge refund",
      });
      carolaToast.success("Refund recorded");
      await loadAdminData();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      carolaToast.error(axiosErr.response?.data?.message || "Refund failed");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-[1440px] border-x border-hairline p-8">
        <CarCardSkeleton />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[900px] border-x border-hairline px-4 py-16 sm:px-8">
        <div className="border border-ember/40 bg-surface p-8">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ember-text">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>Administrator Clearance Required</span>
          </div>
          <h1 className="mt-3 font-display text-4xl text-ink">
            Restricted Control Room
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-silver">
            Your signed-in account (<strong>{user?.email}</strong>) currently has role{" "}
            <code>{user?.role || "customer"}</code>. To promote this account for admin access in this environment, add{" "}
            <code>ADMIN_EMAILS={user?.email}</code> to{" "}
            <code>.env.local</code>, restart the server, and sign out and back in.
          </p>
          <div className="mt-6">
            <Link
              href="/account"
              className="bg-ember px-5 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-white"
            >
              Return to Client Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "fleet", label: `Fleet (${cars.length})`, icon: CarIcon },
    { id: "bookings", label: `Bookings (${bookings.length})`, icon: CalendarClock },
    { id: "customers", label: `Clients (${customers.length})`, icon: Users },
    { id: "payments", label: `Payments (${payments.length})`, icon: CreditCard },
    { id: "coupons", label: `Coupons (${coupons.length})`, icon: Tag },
  ];

  const chartData = {
    labels: overview?.monthlyRevenue.map((m) => m.label) || [],
    datasets: [
      {
        label: "Monthly Revenue (USD)",
        data: overview?.monthlyRevenue.map((m) => m.revenue) || [],
        backgroundColor: "rgba(200, 69, 45, 0.85)",
        borderColor: "#C8452D",
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      <div className="border border-hairline bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              Executive Operations
            </p>
            <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
              Carola Admin Control Room
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/admin/export?type=bookings"
              className="inline-flex items-center gap-1.5 border border-hairline bg-canvas px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:border-border-strong"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Bookings CSV</span>
            </a>
            <a
              href="/api/admin/export?type=payments"
              className="inline-flex items-center gap-1.5 border border-hairline bg-canvas px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:border-border-strong"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Payments CSV</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-t border-hairline pt-6">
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
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 sm:p-8">
        {tab === "overview" && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="border border-hairline bg-surface p-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Gross Revenue
                </div>
                <div className="mt-2 font-mono text-3xl font-medium text-ink">
                  {formatCurrency(overview.kpis.totalRevenue)}
                </div>
              </div>
              <div className="border border-hairline bg-surface p-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Fleet Utilisation
                </div>
                <div className="mt-2 font-mono text-3xl font-medium text-ink">
                  {overview.kpis.fleetUtilisationPct}%
                </div>
              </div>
              <div className="border border-hairline bg-surface p-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Active Trips Live
                </div>
                <div className="mt-2 font-mono text-3xl font-medium text-ember-text">
                  {overview.kpis.activeTrips}
                </div>
              </div>
              <div className="border border-hairline bg-surface p-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Registered Clients
                </div>
                <div className="mt-2 font-mono text-3xl font-medium text-ink">
                  {overview.kpis.totalCustomers}
                </div>
              </div>
            </div>

            <div className="border border-hairline bg-surface p-6">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                6-Month Revenue Performance
              </h2>
              <div className="mt-4 h-72">
                <Bar
                  data={chartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        labels: { color: isLight ? "#484F5C" : "#A6ABB4" },
                      },
                    },
                    scales: {
                      x: {
                        ticks: { color: isLight ? "#484F5C" : "#A6ABB4" },
                        grid: { color: isLight ? "#DFD9CE" : "#25282E" },
                      },
                      y: {
                        ticks: { color: isLight ? "#484F5C" : "#A6ABB4" },
                        grid: { color: isLight ? "#DFD9CE" : "#25282E" },
                      },
                    },
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {tab === "fleet" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                Fleet Inventory &amp; Maintenance Blocks
              </h2>
              <Button
                type="button"
                variant="primary"
                onClick={() => setCarModalOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Fleet Vehicle</span>
              </Button>
            </div>

            <div className="divide-y divide-hairline border border-hairline bg-surface">
              {cars.map((car) => (
                <div
                  key={car._id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={normalizeCarImage(car.images?.[0])}
                      alt={car.carModel}
                      className="h-14 w-24 border border-hairline object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-2xl text-ink">
                          {car.carModel}
                        </span>
                        <Badge
                          variant={
                            car.visibility === "hidden"
                              ? "unavailable"
                              : "available"
                          }
                        >
                          {car.visibility || "active"}
                        </Badge>
                      </div>
                      <p className="font-mono text-xs text-muted">
                        {formatCurrency(parsePrice(car.dailyRentalPrice))}/day ·{" "}
                        {car.location} ·{" "}
                        {car.maintenanceWindows?.length || 0} maintenance blocks
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setMaintCar(car)}
                    >
                      <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Maintenance</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void handleToggleCarVisibility(car)}
                    >
                      {car.visibility === "hidden" ? "Show" : "Hide"}
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => void handleDeleteCar(car._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "bookings" && (
          <div className="divide-y divide-hairline border border-hairline bg-surface">
            {bookings.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No bookings recorded yet"
                  description="Reservations submitted by clients will appear here."
                />
              </div>
            ) : (
              bookings.map((b) => (
                <div
                  key={b._id}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-ember-text">
                        {b.bookingCode || b._id.slice(-6).toUpperCase()}
                      </span>
                      <Badge variant="neutral">
                        {String(b.paymentMethod || "cash").toUpperCase()} ·{" "}
                        {String(b.paymentStatus || "unpaid").toUpperCase()}
                      </Badge>
                    </div>
                    <div className="mt-1 font-display text-2xl text-ink">
                      {b.carModel}
                    </div>
                    <p className="font-mono text-xs text-muted">
                      {b.userEmail} ·{" "}
                      {formatCurrency(
                        typeof b.pricing?.totalAmount === "number"
                          ? b.pricing.totalAmount
                          : parsePrice(b.dailyRentalPrice),
                        { decimals: 2 }
                      )}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <SelectField
                      label="Trip Status"
                      value={
                        (b.timelineStatus || "confirmed") as BookingTimelineStatus
                      }
                      options={TIMELINE_OPTIONS}
                      onChange={(e) =>
                        void handleUpdateBookingStatus(
                          b._id,
                          e.target.value as BookingTimelineStatus
                        )
                      }
                    />
                    <Link
                      href={`/account/bookings/${b._id}`}
                      className="mt-5 border border-hairline px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink hover:border-border-strong"
                    >
                      Inspect / Track
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "customers" && (
          <div className="space-y-10">
            <div>
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                User Accounts &amp; Role Assignment
              </h2>
              <div className="mt-4 divide-y divide-hairline border border-hairline bg-surface">
                {customers.map((c) => (
                  <div
                    key={c._id}
                    className="flex flex-wrap items-center justify-between gap-4 p-4"
                  >
                    <div>
                      <div className="text-sm font-medium text-ink">
                        {c.displayName || c.email}
                      </div>
                      <div className="font-mono text-xs text-muted">
                        {c.email} · {c.bookingsCount} bookings
                      </div>
                    </div>
                    <SelectField
                      label="Role"
                      value={c.role || "customer"}
                      options={[
                        { label: "Customer", value: "customer" },
                        { label: "Admin", value: "admin" },
                        { label: "Driver", value: "driver" },
                        { label: "Host", value: "host" },
                      ]}
                      onChange={(e) =>
                        void handleRoleChange(
                          c.email,
                          e.target.value as
                            | "customer"
                            | "admin"
                            | "driver"
                            | "host"
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-silver">
                Private Licence Verifications ({documents.length})
              </h2>
              {documents.length === 0 ? (
                <p className="mt-3 text-xs text-muted">
                  No uploaded driving licences pending inspection.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-hairline border border-hairline bg-surface">
                  {documents.map((doc) => (
                    <div
                      key={doc._id}
                      className="flex flex-wrap items-center justify-between gap-4 p-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-ink">
                            {doc.licenceNumber}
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
                        <div className="font-mono text-xs text-muted">
                          {doc.userEmail} · Expires {doc.expiryDate}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            void handleVerifyDocument(doc._id, "verified")
                          }
                        >
                          Verify
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() =>
                            void handleVerifyDocument(doc._id, "rejected")
                          }
                        >
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "payments" && (
          <div className="divide-y divide-hairline border border-hairline bg-surface">
            {payments.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No payment transactions yet"
                  description="Stripe and Cash on Pickup ledger entries appear here."
                />
              </div>
            ) : (
              payments.map((p) => (
                <div
                  key={p._id}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-ember-text">
                        {p.bookingCode || p.bookingId.slice(-6).toUpperCase()}
                      </span>
                      <Badge variant="neutral">
                        {p.method.toUpperCase()}
                      </Badge>
                      <Badge
                        variant={
                          p.status === "paid"
                            ? "available"
                            : p.status === "refunded"
                              ? "maintenance"
                              : "neutral"
                        }
                      >
                        {p.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="mt-1 font-mono text-xs text-muted">
                      {p.userEmail} ·{" "}
                      {formatCurrency(p.amount, { decimals: 2 })} ·{" "}
                      {format(new Date(p.createdAt), "MMM d, yyyy")}
                    </p>
                  </div>

                  {p.status === "paid" && (
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => void handleRefundPayment(p.bookingId)}
                    >
                      Issue Refund
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "coupons" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleCreateCoupon}
              className="space-y-4 border border-hairline bg-surface p-6 lg:col-span-4"
            >
              <h2 className="font-display text-2xl text-ink">
                Create Promo Coupon
              </h2>
              <Input
                label="Promo Code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="VIP20"
                required
              />
              <SelectField
                label="Discount Type"
                value={couponType}
                options={[
                  { label: "Percentage (%)", value: "percent" },
                  { label: "Fixed Amount ($)", value: "fixed" },
                ]}
                onChange={(e) =>
                  setCouponType(e.target.value as "percent" | "fixed")
                }
              />
              <Input
                label="Value"
                type="number"
                value={couponValue}
                onChange={(e) => setCouponValue(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" className="w-full">
                Create Coupon
              </Button>
            </form>

            <div className="divide-y divide-hairline border border-hairline bg-surface lg:col-span-8">
              {coupons.map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between gap-4 p-4"
                >
                  <div>
                    <div className="font-mono text-sm font-medium text-ink">
                      {c.code}
                    </div>
                    <div className="font-mono text-xs text-muted">
                      {c.discountType === "percent"
                        ? `${c.value}% off`
                        : `$${c.value} off`}{" "}
                      · Used {c.usedCount || 0} times
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => void handleDeleteCoupon(c._id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ))}
              {coupons.length === 0 && (
                <div className="p-6 text-xs text-silver">
                  Built-in promo codes active out of the box:{" "}
                  <code>ATELIER10</code>, <code>WEEKEND15</code>,{" "}
                  <code>CHAUFFEUR50</code>. Create custom overrides on the left.
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add Vehicle Modal */}
      <Modal
        open={carModalOpen}
        onClose={() => setCarModalOpen(false)}
        title="Add Company Fleet Vehicle"
      >
        <form onSubmit={handleCreateCar} className="space-y-4">
          <Input
            label="Vehicle Model"
            value={newCarModel}
            onChange={(e) => setNewCarModel(e.target.value)}
            placeholder="Porsche 911 Carrera S"
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Daily Rate ($)"
              type="number"
              value={newCarPrice}
              onChange={(e) => setNewCarPrice(e.target.value)}
              required
            />
            <Input
              label="Category"
              value={newCarCategory}
              onChange={(e) => setNewCarCategory(e.target.value)}
              required
            />
          </div>
          <Input
            label="Location Hub"
            value={newCarLocation}
            onChange={(e) => setNewCarLocation(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCarModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Vehicle
            </Button>
          </div>
        </form>
      </Modal>

      {/* Maintenance Modal */}
      <Modal
        open={Boolean(maintCar)}
        onClose={() => setMaintCar(null)}
        title={`Maintenance Schedule · ${maintCar?.carModel || ""}`}
      >
        {maintCar && (
          <div className="space-y-5">
            <form onSubmit={handleAddMaintenance} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Start Date"
                  type="date"
                  value={mwStart}
                  onChange={(e) => setMwStart(e.target.value)}
                  required
                />
                <Input
                  label="End Date"
                  type="date"
                  value={mwEnd}
                  onChange={(e) => setMwEnd(e.target.value)}
                  required
                />
              </div>
              <Input
                label="Reason"
                value={mwReason}
                onChange={(e) => setMwReason(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" className="w-full">
                Block Dates for Maintenance
              </Button>
            </form>

            <div className="divide-y divide-hairline border border-hairline">
              {(maintCar.maintenanceWindows || []).map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between p-3 text-xs"
                >
                  <div>
                    <div className="font-mono text-ink">
                      {w.startDate.slice(0, 10)} → {w.endDate.slice(0, 10)}
                    </div>
                    <div className="text-muted">{w.reason}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void handleRemoveMaintenance(maintCar._id, w.id)
                    }
                    className="text-ember-text hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
              {(!maintCar.maintenanceWindows ||
                maintCar.maintenanceWindows.length === 0) && (
                <div className="p-3 text-xs text-muted">
                  No scheduled maintenance blocks.
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function AdminPage() {
  return (
    <PrivateRoute>
      <AdminDashboardContent />
    </PrivateRoute>
  );
}
