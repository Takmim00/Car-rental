"use client";

import axios from "axios";
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { differenceInCalendarDays, format, startOfDay } from "date-fns";
import { Calendar, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import PrivateRoute from "@/components/PrivateRoute";
import {
  Badge,
  Button,
  DataTable,
  DateRangePicker,
  EmptyState,
  Modal,
  carolaToast,
  type DateRangeValue,
  type TableColumn,
} from "@/components/ui";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { useTheme } from "@/providers/ThemeProvider";
import type { Booking } from "@/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function getBookingDays(book: Booking): number {
  if (!book.startDate || !book.endDate) return 1;
  const s = new Date(book.startDate);
  const e = new Date(book.endDate);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
  return Math.max(1, differenceInCalendarDays(startOfDay(e), startOfDay(s)));
}

function formatDateRange(book: Booking): string {
  if (!book.startDate || !book.endDate) {
    return book.bookingDate || "Not set";
  }
  const start = new Date(book.startDate);
  const end = new Date(book.endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return book.bookingDate || "Not set";
  }
  return `${format(start, "MMM d, yyyy")} → ${format(end, "MMM d, yyyy")}`;
}

function MyBookingContent() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [modifyTarget, setModifyTarget] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    pickupDate: new Date(),
    returnDate: new Date(),
    pickupTime: "10:00",
    returnTime: "10:00",
  });
  const [saving, setSaving] = useState(false);

  const fetchBookings = useCallback(async () => {
    if (!user?.email) return;
    setLoading(true);
    try {
      const { data } = await axios.get<Booking[]>(
        `/api/books/${encodeURIComponent(user.email)}`,
        { withCredentials: true }
      );
      setBookings(data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    void fetchBookings();
  }, [fetchBookings]);

  const openModify = (booking: Booking) => {
    setModifyTarget(booking);
    const s = booking.startDate ? new Date(booking.startDate) : new Date();
    const e = booking.endDate ? new Date(booking.endDate) : new Date();
    setDateRange({
      pickupDate: Number.isNaN(s.getTime()) ? new Date() : s,
      returnDate: Number.isNaN(e.getTime()) ? new Date() : e,
      pickupTime: "10:00",
      returnTime: "10:00",
    });
  };

  const handleConfirmDates = async () => {
    if (!modifyTarget || !dateRange.pickupDate || !dateRange.returnDate) return;
    setSaving(true);
    try {
      const updated = {
        startDate: dateRange.pickupDate.toISOString(),
        endDate: dateRange.returnDate.toISOString(),
        status: "Confirmed",
      };
      const { data } = await axios.patch<{ modifiedCount: number }>(
        `/api/books/dates/${modifyTarget._id}`,
        updated,
        { withCredentials: true }
      );
      if (data.modifiedCount > 0) {
        setBookings((prev) =>
          prev.map((b) =>
            b._id === modifyTarget._id ? { ...b, ...updated } : b
          )
        );
        carolaToast.success("Booking dates updated");
        setModifyTarget(null);
      }
    } catch {
      carolaToast.error("Failed to update booking dates.");
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setSaving(true);
    try {
      const { data } = await axios.patch<{ modifiedCount: number }>(
        `/api/books/${cancelTarget._id}`,
        {},
        { withCredentials: true }
      );
      if (data.modifiedCount > 0) {
        setBookings((prev) =>
          prev.map((b) =>
            b._id === cancelTarget._id ? { ...b, status: "Canceled" } : b
          )
        );
        carolaToast.success("Booking cancelled");
        setCancelTarget(null);
      }
    } catch {
      carolaToast.error("Failed to cancel booking.");
    } finally {
      setSaving(false);
    }
  };

  const columns: TableColumn<Booking>[] = [
    {
      key: "vehicle",
      header: "Vehicle",
      sortable: true,
      sortValue: (b) => b.carModel,
      render: (b) => (
        <div className="flex items-center gap-3">
          <img
            src={normalizeCarImage(b.image)}
            alt={b.carModel}
            className="h-12 w-20 shrink-0 border border-hairline object-cover"
          />
          <span className="font-medium text-ink">{b.carModel}</span>
        </div>
      ),
    },
    {
      key: "dates",
      header: "Rental Dates",
      render: (b) => (
        <div className="font-mono text-xs tabular-nums text-silver">
          <div>{formatDateRange(b)}</div>
          <div className="mt-0.5 text-[10px] text-muted">
            {getBookingDays(b)} {getBookingDays(b) === 1 ? "day" : "days"}
          </div>
        </div>
      ),
    },
    {
      key: "total",
      header: "Total Price",
      align: "right",
      sortable: true,
      sortValue: (b) =>
        getBookingDays(b) * parsePrice(b.dailyRentalPrice),
      render: (b) => {
        const total = getBookingDays(b) * parsePrice(b.dailyRentalPrice);
        return (
          <span className="font-mono font-medium tabular-nums text-ink">
            {formatCurrency(total, { decimals: 2 })}
          </span>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (b) => {
        const st = b.status;
        const variant =
          st === "Confirmed" || st === "confirmed"
            ? "available"
            : st === "Canceled" || st === "cancelled"
              ? "unavailable"
              : "maintenance";
        return (
          <Badge variant={variant} dot>
            {st}
          </Badge>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (b) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Calendar className="h-3.5 w-3.5" />}
            onClick={() => openModify(b)}
          >
            Modify
          </Button>
          {b.status !== "Canceled" && (
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => setCancelTarget(b)}
            >
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  const chartData = {
    labels: bookings.map((b) => b.carModel),
    datasets: [
      {
        label: "Estimated Total ($)",
        data: bookings.map(
          (b) => getBookingDays(b) * parsePrice(b.dailyRentalPrice)
        ),
        backgroundColor: "rgba(200, 69, 45, 0.75)",
        borderColor: "#C8452D",
        borderWidth: 1,
      },
    ],
  };

  const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
        labels: { color: isLight ? "#484F5C" : "#A6ABB4" },
      },
      title: {
        display: true,
        text: "Reservation Spend Overview (USD)",
        color: isLight ? "#121418" : "#F4F2EE",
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
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      <section className="border border-hairline bg-surface p-5 sm:p-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Customer Ledger
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-5xl text-ink">My Bookings</h1>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/account"
              className="border border-ember px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ember-text hover:bg-ember/10"
            >
              Client Dashboard &amp; PDFs →
            </Link>
            <Link
              href="/fleet"
              className="border border-hairline bg-surface px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:border-border-strong"
            >
              Book Another Vehicle →
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 py-8 sm:px-8">
        <DataTable
          caption="My Carola Reservations"
          columns={columns}
          data={bookings}
          rowKey={(b) => b._id}
          loading={loading}
          emptyState={
            <EmptyState
              eyebrow="No Trips"
              title="No Bookings Recorded Yet"
              description="Browse our inspected garage to reserve a self-drive or chauffeur vehicle."
              action={
                <Link
                  href="/fleet"
                  className="inline-flex bg-ember px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-white"
                >
                  Explore Fleet →
                </Link>
              }
            />
          }
        />

        {bookings.length > 0 && (
          <div className="mt-10 border border-hairline bg-surface p-6">
            <h2 className="mb-4 font-display text-3xl text-ink">
              Spend Overview
            </h2>
            <Bar data={chartData} options={chartOptions} />
          </div>
        )}
      </section>

      {/* Modify Dates Modal */}
      <Modal
        open={Boolean(modifyTarget)}
        onClose={() => setModifyTarget(null)}
        title="Modify Booking Dates"
        description={modifyTarget?.carModel}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModifyTarget(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              loading={saving}
              onClick={handleConfirmDates}
            >
              Confirm New Dates
            </Button>
          </>
        }
      >
        <DateRangePicker
          value={dateRange}
          onChange={setDateRange}
          months={1}
          showTimeSelect={false}
        />
      </Modal>

      {/* Cancel Confirmation Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Reservation"
        description={`Cancel ${cancelTarget?.carModel || "this booking"}?`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelTarget(null)}>
              Keep Booking
            </Button>
            <Button
              variant="danger"
              loading={saving}
              onClick={handleConfirmCancel}
            >
              Yes, Cancel
            </Button>
          </>
        }
      >
        <p className="text-sm text-silver">
          Cancellations at least 24 hours prior to pickup incur no fee. This
          updates your reservation status to Canceled.
        </p>
      </Modal>
    </div>
  );
}

export default function MyBookingPage() {
  return (
    <PrivateRoute>
      <MyBookingContent />
    </PrivateRoute>
  );
}
