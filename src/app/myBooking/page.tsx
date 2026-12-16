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
import { useCallback, useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { CiCalendarDate } from "react-icons/ci";
import { LuTrash2 } from "react-icons/lu";
import Swal from "sweetalert2";
import PrivateRoute from "@/components/PrivateRoute";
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

function formatBookingRange(startDate?: string, endDate?: string, fallback?: string): string {
  if (!startDate || !endDate) {
    return fallback || "Not set";
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return fallback || "Not set";
  }
  return `${start.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })} ${start.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })} to ${end.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })} ${end.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

function MyBookingContent() {
  const { user } = useAuth();
  const [cars, setCars] = useState<Booking[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(new Date());

  const fetchAllBooks = useCallback(async () => {
    if (!user?.email) return;
    try {
      const { data } = await axios.get<Booking[]>(
        `/api/books/${encodeURIComponent(user.email)}`,
        { withCredentials: true }
      );
      setCars(data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
    }
  }, [user?.email]);

  useEffect(() => {
    fetchAllBooks();
  }, [fetchAllBooks]);

  const handleCancel = (_id: string) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You want to cancel this booking?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, Cancel it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const { data } = await axios.patch<{ modifiedCount: number }>(
            `/api/books/${_id}`,
            {},
            { withCredentials: true }
          );
          if (data.modifiedCount > 0) {
            Swal.fire({
              title: "Canceled!",
              text: "Your booking has been canceled successfully.",
              icon: "success",
            });
            setCars((prev) =>
              prev.map((car) =>
                car._id === _id ? { ...car, status: "Canceled" } : car
              )
            );
          }
        } catch (error) {
          console.error("Error canceling booking:", error);
        }
      }
    });
  };

  const openModifyModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setStartDate(
      booking.startDate && !Number.isNaN(new Date(booking.startDate).getTime())
        ? new Date(booking.startDate)
        : new Date()
    );
    setEndDate(
      booking.endDate && !Number.isNaN(new Date(booking.endDate).getTime())
        ? new Date(booking.endDate)
        : new Date()
    );
    setIsModalOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedBooking || !startDate || !endDate) return;

    const updatedData = {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      status: "Confirmed",
    };

    try {
      const response = await axios.patch<{ modifiedCount: number }>(
        `/api/books/dates/${selectedBooking._id}`,
        updatedData,
        {
          headers: {
            "Content-Type": "application/json",
          },
          withCredentials: true,
        }
      );

      if (response.data.modifiedCount > 0) {
        setCars((prevCars) =>
          prevCars.map((car) =>
            car._id === selectedBooking._id ? { ...car, ...updatedData } : car
          )
        );
        Swal.fire({
          title: "Updated!",
          text: "Booking dates updated successfully, and status confirmed.",
          icon: "success",
        });

        setIsModalOpen(false);
      }
    } catch (error) {
      Swal.fire({
        title: "Error!",
        text: "Failed to update booking dates.",
        icon: "error",
      });
      console.error(error);
    }
  };

  const chartData = {
    labels: cars.map((car) => car.carModel),
    datasets: [
      {
        label: "Daily Rental Price",
        data: cars.map((car) => Number(car.dailyRentalPrice)),
        backgroundColor: "rgba(220, 38, 38, 0.6)",
        borderColor: "rgba(185, 28, 28, 1)",
        borderWidth: 1,
      },
    ],
  };

  const chartOptions: ChartOptions<"bar"> = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
      },
      title: {
        display: true,
        text: "Car Daily Rental Prices",
        color: "#b91c1c",
      },
    },
  };

  return (
    <div className="w-11/12 mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">My Bookings</h1>

      {/* Booking Table */}
      <div className="overflow-x-auto">
        <table className="table-auto w-full border-collapse border border-red-200 rounded-lg overflow-hidden">
          <thead className="bg-red-500 text-white">
            <tr>
              <th className="px-4 py-2">Car Image</th>
              <th className="px-4 py-2">Car Model</th>
              <th className="px-4 py-2">Booking Date</th>
              <th className="px-4 py-2">Total Price</th>
              <th className="px-4 py-2">Booking Status</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((book) => (
              <tr key={book._id} className="border-b border-red-100">
                <td className="px-4 py-2 text-center">
                  <img
                    src={book.image}
                    alt={book.carModel}
                    className="w-16 h-16 object-cover rounded-md mx-auto"
                  />
                </td>
                <td className="px-4 py-2 text-center">{book.carModel}</td>
                <td className="px-4 py-2 text-center">
                  {formatBookingRange(
                    book.startDate,
                    book.endDate,
                    book.bookingDate
                  )}
                </td>
                <td className="px-4 py-2 text-center">
                  ${book.dailyRentalPrice}
                </td>
                <td className="px-4 py-2 text-center">
                  <div
                    className={`inline-flex items-center px-3 py-1 rounded-full gap-x-2 ${
                      book.status === "Pending"
                        ? "bg-yellow-100/60 text-yellow-500"
                        : ""
                    } ${
                      book.status === "Confirmed"
                        ? "bg-green-100/60 text-green-500"
                        : ""
                    } ${
                      book.status === "Canceled"
                        ? "bg-red-100/60 text-red-500"
                        : ""
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        book.status === "Pending" ? "bg-yellow-500" : ""
                      } ${book.status === "Confirmed" ? "bg-green-500" : ""} ${
                        book.status === "Canceled" ? "bg-red-500" : ""
                      }`}
                    ></span>
                    <h2 className="text-sm font-normal">{book.status}</h2>
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div className="flex flex-col md:flex-row items-center justify-center gap-2 text-center">
                    <button
                      type="button"
                      className="bg-red-600 flex items-center gap-1 text-white px-2 py-1 rounded-md hover:bg-red-700 transition duration-300"
                      onClick={() => openModifyModal(book)}
                    >
                      Modify <CiCalendarDate className="text-xl font-bold" />
                    </button>
                    <button
                      type="button"
                      className="bg-gray-500 flex items-center gap-1 text-white px-3 py-1 rounded-md hover:bg-gray-600 transition duration-300"
                      onClick={() => handleCancel(book._id)}
                    >
                      Cancel <LuTrash2 />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Chart Section */}
      <div className="my-8">
        <h2 className="text-2xl font-bold mb-4">Data Visualization</h2>
        <div className="bg-white p-4 rounded-md shadow-md">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white p-6 rounded-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Modify Booking Date</h2>
            <div className="mb-4">
              <label className="block mb-2 font-medium">Start Date</label>
              <DatePicker
                className="border p-2 rounded-md w-full"
                selected={startDate}
                onChange={(date: Date | null) => setStartDate(date)}
              />
            </div>
            <div className="mb-4">
              <label className="block mb-2 font-medium">End Date</label>
              <DatePicker
                className="border p-2 rounded-md w-full"
                selected={endDate}
                onChange={(date: Date | null) => setEndDate(date)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="bg-gray-500 text-white px-3 py-1 rounded-md hover:bg-gray-600 transition duration-300"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700 transition duration-300"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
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
