"use client";

import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Swal from "sweetalert2";
import PrivateRoute from "@/components/PrivateRoute";
import { useAuth } from "@/providers/AuthProvider";
import type { Car } from "@/types";

function MyCarContent() {
  const { user } = useAuth();
  const [cars, setCars] = useState<Car[]>([]);
  const [sortBy, setSortBy] = useState<string>("");
  const [order, setOrder] = useState<string>("asc");
  const router = useRouter();

  const fetchCars = useCallback(async () => {
    if (!user?.email) return;
    try {
      const params = new URLSearchParams({ email: user.email });
      if (sortBy) params.set("sortBy", sortBy);
      if (order) params.set("order", order);

      const { data } = await axios.get<Car[]>(
        `/api/myCars?${params.toString()}`,
        { withCredentials: true }
      );
      setCars(data);
    } catch (error) {
      console.error("Error fetching user cars:", error);
    }
  }, [user?.email, sortBy, order]);

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  const handleDelete = (_id: string) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const { data } = await axios.delete<{ deletedCount: number }>(
            `/api/cars/${_id}`,
            { withCredentials: true }
          );
          if (data.deletedCount > 0) {
            Swal.fire({
              title: "Deleted!",
              text: "Your car has been deleted successfully.",
              icon: "success",
            });
            setCars((prev) => prev.filter((car) => car._id !== _id));
          }
        } catch (error) {
          console.error("Error deleting car:", error);
          Swal.fire({
            title: "Error!",
            text: "Failed to delete car.",
            icon: "error",
          });
        }
      }
    });
  };

  const handleUpdate = (id: string) => {
    router.push(`/updateCar/${id}`);
  };

  return (
    <div className="p-6 w-11/12 mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold mb-2 md:mb-6 text-red-800">
          Manage Your Cars
        </h1>
        <div className="mb-4 flex gap-4 items-center">
          {/* Date Sorting */}
          <div>
            <select
              className="border p-2 rounded"
              defaultValue=""
              onChange={(e) => {
                const [field, orderValue] = e.target.value.split("-");
                setSortBy(field);
                setOrder(orderValue);
              }}
            >
              <option value="" disabled>
                Sort by Date
              </option>
              <option value="dateAdded-desc">Newest Date</option>
              <option value="dateAdded-asc">Oldest Date</option>
            </select>
          </div>

          {/* Price Sorting */}
          <div>
            <select
              className="border p-2 rounded"
              defaultValue=""
              onChange={(e) => {
                const [field, orderValue] = e.target.value.split("-");
                setSortBy(field);
                setOrder(orderValue);
              }}
            >
              <option value="" disabled>
                Sort by Price
              </option>
              <option value="dailyRentalPrice-asc">Lowest Price</option>
              <option value="dailyRentalPrice-desc">Highest Price</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg shadow-md">
        <table className="min-w-full border border-red-200 rounded-lg overflow-hidden">
          <thead className="bg-red-500 text-white">
            <tr>
              <th className="px-4 py-3 border border-gray-300">Car Image</th>
              <th className="px-4 py-3 border border-gray-300">Car Model</th>
              <th className="px-4 py-3 border border-gray-300">
                Daily Rental Price
              </th>
              <th className="px-4 py-2 border border-gray-300">Availability</th>
              <th className="px-4 py-2 border border-gray-300">Date Added</th>
              <th className="px-4 py-2 border border-gray-300">Action</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car, index) => (
              <tr
                key={car._id}
                className={`hover:bg-red-50 ${
                  index % 2 === 0 ? "bg-red-100" : "bg-white"
                }`}
              >
                <td className="px-4 py-3 text-center border-r border-red-200">
                  <img
                    src={car.images?.[0]}
                    alt={car.carModel}
                    className="w-24 h-16 object-cover mx-auto rounded-md border border-red-300 shadow-sm"
                  />
                </td>
                <td className="px-4 py-2 text-center">{car.carModel}</td>
                <td className="px-4 py-2 text-center">
                  ${car.dailyRentalPrice}/Day
                </td>
                <td className="px-4 py-2 text-center">
                  <span
                    className={
                      car.bookingCount > 0
                        ? "text-red-600 font-bold"
                        : "text-green-600 font-bold"
                    }
                  >
                    {car.bookingCount > 0 ? "Unavailable" : "Available"}
                  </span>
                </td>
                <td className="px-4 py-2 text-center">
                  {new Date(car.dateAdded).toLocaleDateString()}
                </td>
                <td className="px-4 py-2 text-center">
                  <div className="flex justify-center items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleUpdate(car._id)}
                      className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition duration-300"
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(car._id)}
                      className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 transition duration-300"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {cars.length === 0 && (
          <p className="text-center text-red-700 font-semibold text-xl mt-6 p-8 bg-red-50 rounded-lg">
            It seems you haven&apos;t added any cars yet!{" "}
            <Link
              href="/addCar"
              className="text-red-600 underline hover:text-red-800"
            >
              Add Your First Car
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}

export default function MyCarPage() {
  return (
    <PrivateRoute>
      <MyCarContent />
    </PrivateRoute>
  );
}
