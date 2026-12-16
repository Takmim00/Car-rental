"use client";

import axios, { AxiosError } from "axios";
import { format } from "date-fns";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import toast from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
import { useAuth } from "@/providers/AuthProvider";
import type { Car } from "@/types";

function CarDetailsContent() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!id) return;
    const fetchCarData = async () => {
      try {
        const { data } = await axios.get<Car>(`/api/car/${id}`);
        setCar(data);
      } catch (error) {
        console.error("Error fetching car details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCarData();
  }, [id]);

  const handleBooking = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!car || !user?.email) return;

    if (user.email === car.email) {
      toast.error("Action not permitted!");
      return;
    }

    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const bookingDate = format(now, "dd-MM-yyyy");

    const bookingDetails = {
      carId: car._id,
      userEmail: user.email,
      carModel: car.carModel,
      dailyRentalPrice: car.dailyRentalPrice,
      bookingDate,
      startDate: now.toISOString(),
      endDate: tomorrow.toISOString(),
      image: car.images?.[0],
      status: "Pending",
    };

    try {
      await axios.post("/api/addBooking", bookingDetails);
      toast.success("Data Added Successfully!!!");
      router.push("/myBooking");
    } catch (err) {
      const axiosErr = err as AxiosError<string | { message?: string }>;
      const data = axiosErr?.response?.data;
      const msg =
        typeof data === "string"
          ? data
          : data?.message || "Failed to book this car";
      toast.error(msg);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-red-500"></div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="container mx-auto px-4 py-12 text-center text-gray-600 text-xl">
        Car not found.
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 w-11/12">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden md:flex">
        {/* Image Section */}
        <div className="md:w-1/2">
          <img
            src={car.images?.[0]}
            alt={car.carModel}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details Section */}
        <div className="md:w-1/2 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              {car.carModel}
            </h2>
            <p className="text-gray-700 mb-4 leading-relaxed">
              {car.description}
            </p>

            <p className="text-2xl font-semibold text-red-600 mb-4">
              ${car.dailyRentalPrice}/Day
            </p>

            <div className="mb-4">
              <span className="text-lg font-semibold text-gray-800 mr-2">
                Availability:
              </span>
              <span
                className={`text-lg font-bold ${
                  car.availability === "Available"
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {car.availability}
              </span>
            </div>

            <p className="text-gray-600 text-sm mb-2">
              <span className="font-semibold">Date Added:</span>{" "}
              {car.dateAdded
                ? new Date(car.dateAdded).toLocaleDateString()
                : "N/A"}
            </p>
            <p className="text-gray-600 text-sm mb-4">
              <span className="font-semibold">Features:</span> {car.features}
            </p>
          </div>

          <button
            type="button"
            onClick={handleBooking}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg text-xl font-semibold transition duration-300 ease-in-out"
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CarDetailsPage() {
  return (
    <PrivateRoute>
      <CarDetailsContent />
    </PrivateRoute>
  );
}
