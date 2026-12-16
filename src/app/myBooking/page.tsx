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
import { AnimatePresence, motion } from "motion/react";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock3,
  CreditCard,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import PrivateRoute from "@/components/PrivateRoute";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import { luxSwal } from "@/lib/swal";
import {
  cn,
  daysBetween,
  EASE_LUX,
  FALLBACK_CAR_IMAGE,
  formatDate,
  formatPrice,
} from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import type { Booking } from "@/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const STATUS_TABS = ["All", "Pending", "Confirmed", "Canceled"] as const;

function MyBookingContent() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(
    new Date(Date.now() + 24 * 60 * 60 * 1000)
  );
  const [updating, setUpdating] = useState<boolean>(false);

  const fetchAllBooks = useCallback(async () => {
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
    fetchAllBooks();
  }, [fetchAllBooks]);

  const handleCancel = (_id: string) => {
    luxSwal
      .fire({
        title: "Cancel reservation?",
        text: "Your booking status will be updated to Canceled.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, cancel it",
        cancelButtonText: "Keep booking",
      })
      .then(async (result) => {
        if (!result.isConfirmed) return;
        try {
          const { data } = await axios.patch<{ modifiedCount: number }>(
            `/api/books/${_id}`,
            {},
            { withCredentials: true }
          );
          if (data.modifiedCount > 0) {
            luxSwal.fire({
              title: "Reservation canceled",
              text: "Your booking has been canceled.",
              icon: "success",
            });
            setBookings((prev) =>
              prev.map((b) =>
                b._id === _id ? { ...b, status: "Canceled" } : b
              )
            );
          }
        } catch (error) {
          console.error("Error canceling booking:", error);
        }
      });
  };

  const openModifyModal = (booking: Booking) => {
    const start =
      booking.startDate && !Number.isNaN(new Date(booking.startDate).getTime())
        ? new Date(booking.startDate)
        : new Date();
    const end =
      booking.endDate && !Number.isNaN(new Date(booking.endDate).getTime())
        ? new Date(booking.endDate)
        : new Date(start.getTime() + 24 * 60 * 60 * 1000);

    setSelectedBooking(booking);
    setStartDate(start);
    setEndDate(
      end > start ? end : new Date(start.getTime() + 24 * 60 * 60 * 1000)
    );
  };

  const handleConfirmDates = async () => {
    if (!selectedBooking) return;
    setUpdating(true);

    const totalDays = daysBetween(startDate, endDate);
    const totalPrice =
      totalDays * (Number(selectedBooking.dailyRentalPrice) || 0);

    const updatedData = {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      totalDays,
      totalPrice,
      status: "Confirmed",
    };

    try {
      const response = await axios.patch<{ modifiedCount: number }>(
        `/api/books/dates/${selectedBooking._id}`,
        updatedData,
        { withCredentials: true }
      );

      if (response.data.modifiedCount > 0) {
        setBookings((prev) =>
          prev.map((b) =>
            b._id === selectedBooking._id ? { ...b, ...updatedData } : b
          )
        );
        setSelectedBooking(null);
        luxSwal.fire({
          title: "Dates updated",
          text: "Your reservation dates are confirmed.",
          icon: "success",
        });
      }
    } catch (error) {
      console.error(error);
      luxSwal.fire({
        title: "Update failed",
        text: "Unable to modify booking dates right now.",
        icon: "error",
      });
    } finally {
      setUpdating(false);
    }
  };

  const filtered =
    statusFilter === "All"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const activeCount = bookings.filter((b) => b.status !== "Canceled").length;
  const totalSpend = bookings
    .filter((b) => b.status !== "Canceled")
    .reduce(
      (sum, b) => sum + Number(b.totalPrice ?? b.dailyRentalPrice ?? 0),
      0
    );

  const chartData = {
    labels: bookings.map((b) => b.carModel),
    datasets: [
      {
        label: "Daily Rate ($)",
        data: bookings.map((b) => Number(b.dailyRentalPrice) || 0),
        backgroundColor: "rgba(201, 169, 110, 0.55)",
        borderColor: "#EBD9B4",
        borderWidth: 1,
        borderRadius: 10,
      },
    ],
  };

  const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: "#9A968E" },
      },
      title: {
        display: false,
      },
    },
    scales: {
      x: {
        ticks: { color: "#9A968E" },
        grid: { color: "rgba(255,255,255,0.04)" },
      },
      y: {
        ticks: { color: "#9A968E" },
        grid: { color: "rgba(255,255,255,0.06)" },
      },
    },
  };

  return (
    <div className="pb-28">
      <PageHeader
        eyebrow="Member dashboard"
        title={
          <>
            My <em className="text-gold-gradient italic">reservations.</em>
          </>
        }
        description="Track your upcoming drives, modify pick-up and return dates, or review your rental history."
        actions={
          <Link href="/availableCar" className="btn-gold">
            Book another car
          </Link>
        }
      />

      <section className="container-lux">
        {/* Summary Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card-lux p-6">
            <div className="flex items-center justify-between text-mist">
              <span className="text-[11px] uppercase tracking-[0.22em]">
                Total bookings
              </span>
              <Calendar size={17} className="text-gold-400" />
            </div>
            <p className="mt-4 font-display text-4xl text-ivory">
              {bookings.length}
            </p>
          </div>
          <div className="card-lux p-6">
            <div className="flex items-center justify-between text-mist">
              <span className="text-[11px] uppercase tracking-[0.22em]">
                Active trips
              </span>
              <CheckCircle2 size={17} className="text-emerald-400" />
            </div>
            <p className="mt-4 font-display text-4xl text-ivory">
              {activeCount}
            </p>
          </div>
          <div className="card-lux p-6">
            <div className="flex items-center justify-between text-mist">
              <span className="text-[11px] uppercase tracking-[0.22em]">
                Estimated value
              </span>
              <CreditCard size={17} className="text-gold-400" />
            </div>
            <p className="mt-4 font-display text-4xl text-gold-300">
              {formatPrice(totalSpend)}
            </p>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="mt-10 flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "rounded-full px-5 py-2 text-xs transition-all",
                statusFilter === tab
                  ? "bg-gold-500 font-semibold text-ink-950"
                  : "border border-white/10 bg-white/[0.02] text-mist hover:text-ivory"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <div className="card-lux mt-8 px-8 py-20 text-center">
            <p className="font-display text-3xl text-ivory">
              No reservations yet
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-mist">
              Explore our curated collection and reserve your first drive in
              seconds.
            </p>
            <Link href="/availableCar" className="btn-gold mt-8">
              Explore fleet
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {filtered.map((book) => {
              const displayPrice = book.totalPrice ?? book.dailyRentalPrice;
              return (
                <div
                  key={book._id}
                  className="card-lux flex flex-col gap-5 p-5 transition-colors hover:border-gold-500/30 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex items-center gap-5">
                    <img
                      src={book.image || FALLBACK_CAR_IMAGE}
                      alt={book.carModel}
                      className="h-24 w-32 shrink-0 rounded-2xl border border-white/10 object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-2xl text-ivory">
                          {book.carModel}
                        </h3>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]",
                            book.status === "Confirmed" &&
                              "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
                            book.status === "Pending" &&
                              "border border-gold-500/30 bg-gold-500/10 text-gold-300",
                            book.status === "Canceled" &&
                              "border border-red-400/30 bg-red-400/10 text-red-300"
                          )}
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              book.status === "Confirmed" && "bg-emerald-400",
                              book.status === "Pending" && "bg-gold-400",
                              book.status === "Canceled" && "bg-red-400"
                            )}
                          />
                          {book.status}
                        </span>
                      </div>

                      <p className="mt-2 flex items-center gap-2 text-xs text-mist">
                        <Clock3 size={13} className="text-gold-400" />
                        {book.startDate && book.endDate
                          ? `${formatDate(book.startDate)} → ${formatDate(book.endDate)}`
                          : book.bookingDate || "Dates pending"}
                        {book.totalDays ? ` · ${book.totalDays}d` : ""}
                      </p>

                      <p className="mt-2 font-display text-2xl text-gold-300">
                        {formatPrice(displayPrice)}
                        {!book.totalPrice && (
                          <span className="ml-1 font-sans text-xs text-mist">
                            / day
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 md:shrink-0">
                    <button
                      type="button"
                      onClick={() => openModifyModal(book)}
                      disabled={book.status === "Canceled"}
                      className="btn-outline !px-4 !py-2.5 text-xs disabled:opacity-40"
                    >
                      <CalendarClock size={14} /> Modify dates
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCancel(book._id)}
                      disabled={book.status === "Canceled"}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-500/25 bg-red-500/10 px-4 py-2.5 text-xs text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-40"
                    >
                      <Trash2 size={14} /> Cancel
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Analytics Chart */}
        {bookings.length > 0 && (
          <div className="card-lux mt-14 p-7 sm:p-8">
            <span className="eyebrow">Analytics</span>
            <h2 className="font-display mt-3 text-3xl">
              Daily rental rate overview
            </h2>
            <div className="mt-8 h-72 w-full">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        )}
      </section>

      {/* Modify Dates Modal */}
      <AnimatePresence>
        {selectedBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.35, ease: EASE_LUX }}
              className="glass relative w-full max-w-md rounded-3xl p-7 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close modal"
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-mist hover:text-ivory"
              >
                <X size={16} />
              </button>

              <span className="eyebrow">Reschedule</span>
              <h3 className="mt-3 font-display text-3xl">
                {selectedBooking.carModel}
              </h3>

              <div className="mt-6 space-y-4">
                <div>
                  <label className="label-lux">Pick-up date</label>
                  <DatePicker
                    selected={startDate}
                    minDate={new Date()}
                    onChange={(date: Date | null) => {
                      if (!date) return;
                      setStartDate(date);
                      if (date >= endDate) {
                        setEndDate(
                          new Date(date.getTime() + 24 * 60 * 60 * 1000)
                        );
                      }
                    }}
                    className="input-lux"
                    dateFormat="dd MMM yyyy"
                  />
                </div>
                <div>
                  <label className="label-lux">Return date</label>
                  <DatePicker
                    selected={endDate}
                    minDate={
                      new Date(startDate.getTime() + 24 * 60 * 60 * 1000)
                    }
                    onChange={(date: Date | null) => {
                      if (date) setEndDate(date);
                    }}
                    className="input-lux"
                    dateFormat="dd MMM yyyy"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-baseline justify-between rounded-2xl border border-white/5 bg-white/[0.02] px-5 py-4">
                <span className="text-xs uppercase tracking-[0.2em] text-mist">
                  Updated total ({daysBetween(startDate, endDate)}d)
                </span>
                <span className="font-display text-2xl text-gold-300">
                  {formatPrice(
                    daysBetween(startDate, endDate) *
                      (Number(selectedBooking.dailyRentalPrice) || 0)
                  )}
                </span>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedBooking(null)}
                  className="btn-outline !px-5 !py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDates}
                  disabled={updating}
                  className="btn-gold !px-6 !py-2.5 text-xs"
                >
                  {updating ? "Saving…" : "Confirm dates"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
