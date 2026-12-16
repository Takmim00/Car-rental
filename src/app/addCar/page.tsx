"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
import { useAuth } from "@/providers/AuthProvider";

const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dlogratts";
const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "Car_rental";

function AddCarContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedImages((prevImages) => [...prevImages, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const handleRemoveImage = (index: number) => {
    setUploadedImages((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    if (!file) return null;
    const imgData = new FormData();
    imgData.append("file", file);
    imgData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    imgData.append("cloud_name", CLOUDINARY_CLOUD_NAME);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: imgData,
      }
    );

    const uploadedImageData = (await res.json()) as {
      secure_url?: string;
      url?: string;
    };
    return uploadedImageData.secure_url || uploadedImageData.url || null;
  };

  const handleAddCar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const carModel = String(formData.get("carModel") || "");
      const dailyRentalPrice = Number(formData.get("dailyRentalPrice") || 0);
      const availability = String(formData.get("availability") || "Available");
      const vehicleRegNumber = String(formData.get("vehicleRegNumber") || "");
      const features = String(formData.get("features") || "GPS");
      const description = String(formData.get("description") || "");
      const location = String(formData.get("location") || "");

      const uploadedUrls = (
        await Promise.all(uploadedImages.map((file) => uploadImage(file)))
      ).filter((url): url is string => Boolean(url));

      const addCar = {
        carModel,
        dailyRentalPrice,
        availability,
        vehicleRegNumber,
        features,
        description,
        images: uploadedUrls,
        location,
        bookingCount: 0,
        name: user?.displayName ?? null,
        email: user?.email ?? null,
        dateAdded: new Date().toISOString(),
        bookingStatus: "pending",
      };

      await axios.post("/api/add-car", addCar);
      form.reset();
      setUploadedImages([]);
      toast.success("Data Added Successfully!!!");
      router.push("/myCar");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to add car";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-8 bg-red-50 rounded-xl shadow-2xl my-8">
      <h2 className="text-3xl font-bold text-center text-red-800 mb-8">
        Add a New Car
      </h2>

      <form onSubmit={handleAddCar} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Car Model */}
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1">
              Car Model
            </label>
            <input
              type="text"
              name="carModel"
              className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 transition duration-200 ease-in-out"
              placeholder="Enter Car Model"
              required
            />
          </div>

          {/* Daily Rental Price */}
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1">
              Daily Rental Price
            </label>
            <input
              type="number"
              name="dailyRentalPrice"
              className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 transition duration-200 ease-in-out"
              placeholder="Enter Daily Rental Price"
              required
            />
          </div>

          {/* Availability */}
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1">
              Availability
            </label>
            <select
              name="availability"
              className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 transition duration-200 ease-in-out"
            >
              <option value="Available">Available</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </div>

          {/* Vehicle Registration Number */}
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1">
              Vehicle Registration Number
            </label>
            <input
              type="text"
              name="vehicleRegNumber"
              className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 transition duration-200 ease-in-out"
              placeholder="Enter Registration Number"
            />
          </div>

          {/* Features */}
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1">
              Features
            </label>
            <select
              name="features"
              className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 transition duration-200 ease-in-out"
            >
              <option value="GPS">GPS</option>
              <option value="AC">AC</option>
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1">
              Location
            </label>
            <input
              type="text"
              name="location"
              className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 transition duration-200 ease-in-out"
              placeholder="Enter Location"
              required
            />
          </div>
        </div>

        <div>
          {/* Description */}
          <label className="block text-sm font-medium text-red-800 mb-1">
            Description
          </label>
          <textarea
            name="description"
            rows={4}
            className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 transition duration-200 ease-in-out"
            placeholder="Enter Description"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-red-800 mb-1">
            Images
          </label>
          <div
            {...getRootProps()}
            className="border-2 border-dashed border-red-300 rounded-lg p-6 bg-red-100 flex flex-col items-center justify-center cursor-pointer hover:border-red-500 transition duration-200 ease-in-out"
          >
            <input {...getInputProps()} />
            <div className="text-center">
              {isDragActive ? (
                <p className="text-red-700 font-semibold">
                  Drop the files here...
                </p>
              ) : (
                <p className="text-red-600">
                  Drag &apos;n&apos; drop some files here, or click to select
                  files
                </p>
              )}
            </div>
          </div>

          <div className="mt-4">
            {uploadedImages.length > 0 && (
              <div className="flex flex-wrap gap-4">
                {uploadedImages.map((file, index) => (
                  <div
                    key={index}
                    className="relative w-32 h-32 border border-red-300 rounded-lg overflow-hidden shadow-md"
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white px-2 py-1 rounded-full text-sm"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full p-4 bg-red-700 text-white font-bold text-lg rounded-md hover:bg-red-800 disabled:opacity-60 transition duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
        >
          {submitting ? "Adding Car..." : "Add Car"}
        </button>
      </form>
    </div>
  );
}

export default function AddCarPage() {
  return (
    <PrivateRoute>
      <AddCarContent />
    </PrivateRoute>
  );
}
