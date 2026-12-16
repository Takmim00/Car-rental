"use client";

import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
import type { Car } from "@/types";

const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dlogratts";
const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "Car_rental";

function UpdateCarContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [features, setFeatures] = useState<string>("GPS");
  const [availability, setAvailability] = useState<string>("Available");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [car, setCar] = useState<Partial<Car>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedImages((prevImages) => [...prevImages, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const handleRemoveImage = (index: number, type: "url" | "file") => {
    if (type === "url") {
      setImageUrls((prevUrls) => prevUrls.filter((_, i) => i !== index));
    } else {
      setUploadedImages((prevImages) =>
        prevImages.filter((_, i) => i !== index)
      );
    }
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

  useEffect(() => {
    if (!id) return;
    const fetchCarData = async () => {
      try {
        const { data } = await axios.get<Car>(`/api/car/${id}`);
        setCar(data);
        setImageUrls(data.images || []);
        if (data.availability) setAvailability(data.availability);
        if (data.features) setFeatures(data.features);
      } catch (error) {
        console.error("Error fetching car data:", error);
      }
    };
    fetchCarData();
  }, [id]);

  const handleAvailabilityChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setAvailability(e.target.value);
  };

  const handleFeaturesChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setFeatures(e.target.value);
  };

  const handleUpdateCar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const carModel = String(formData.get("carModel") || "");
      const dailyRentalPrice = Number(formData.get("dailyRentalPrice") || 0);
      const vehicleRegNumber = String(formData.get("vehicleRegNumber") || "");
      const description = String(formData.get("description") || "");
      const location = String(formData.get("location") || "");

      const uploadedUrls = (
        await Promise.all(uploadedImages.map((file) => uploadImage(file)))
      ).filter((url): url is string => Boolean(url));

      const updatedImageUrls = [...imageUrls, ...uploadedUrls];

      const updateCar = {
        carModel,
        dailyRentalPrice,
        availability,
        vehicleRegNumber,
        features,
        description,
        images: updatedImageUrls,
        location,
        bookingCount: car.bookingCount ?? 0,
        dateAdded: new Date().toISOString(),
        bookingStatus: car.bookingStatus ?? "pending",
      };

      await axios.put(`/api/updateCars/${id}`, updateCar);
      form.reset();
      setImageUrls(updatedImageUrls);
      setUploadedImages([]);
      toast.success("Data Updated Successfully!!!");
      router.push("/myCar");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update car";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 bg-red-50 rounded-lg shadow-xl my-8">
      <h2 className="text-3xl font-bold text-red-800 mb-8 text-center">
        Update Car Information
      </h2>

      <form
        onSubmit={handleUpdateCar}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <div className="col-span-2 md:col-span-1">
          <label className="block text-sm font-medium text-gray-700">
            Car Model
          </label>
          <input
            type="text"
            name="carModel"
            defaultValue={car.carModel || ""}
            className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="Enter Car Model"
            required
          />
        </div>

        <div className="col-span-2 md:col-span-1">
          <label className="block text-sm font-medium text-gray-700">
            Daily Rental Price
          </label>
          <input
            type="number"
            defaultValue={car.dailyRentalPrice ?? ""}
            name="dailyRentalPrice"
            className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="Enter Daily Rental Price"
            required
          />
        </div>

        <div className="col-span-2 md:col-span-1">
          <label className="block text-sm font-medium text-gray-700">
            Availability
          </label>
          <select
            name="availability"
            value={availability}
            onChange={handleAvailabilityChange}
            className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="Available">Available</option>
            <option value="Unavailable">Unavailable</option>
          </select>
        </div>

        <div className="col-span-2 md:col-span-1">
          <label className="block text-sm font-medium text-gray-700">
            Vehicle Registration Number
          </label>
          <input
            type="text"
            defaultValue={car.vehicleRegNumber || ""}
            name="vehicleRegNumber"
            className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="Enter Registration Number"
            required
          />
        </div>

        <div className="col-span-2 md:col-span-1">
          <label className="block text-sm font-medium text-gray-700">
            Features
          </label>
          <select
            name="features"
            value={features}
            onChange={handleFeaturesChange}
            className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="GPS">GPS</option>
            <option value="AC">AC</option>
          </select>
        </div>

        <div className="col-span-2 md:col-span-1">
          <label className="block text-sm font-medium text-gray-700">
            Location
          </label>
          <input
            type="text"
            defaultValue={car.location || ""}
            name="location"
            className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="Enter Location"
            required
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            name="description"
            defaultValue={car.description || ""}
            className="mt-1 p-3 w-full border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="Enter Description"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700">
            Images
          </label>
          <div
            {...getRootProps()}
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:border-blue-500"
          >
            <input {...getInputProps()} />
            <div className="text-center">
              {isDragActive ? (
                <p className="text-gray-700">Drop the files here...</p>
              ) : (
                <>
                  <p className="text-gray-500">
                    Drag &apos;n&apos; drop some files here, or click to select
                    files
                  </p>
                  <p className="text-sm text-gray-400">
                    Supported files: JPG, PNG, GIF
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap gap-4">
              {imageUrls.map((url, index) => (
                <div
                  key={`image-url-${index}`}
                  className="relative w-32 h-32 border rounded-lg overflow-hidden"
                >
                  <img
                    src={url}
                    alt="Uploaded"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index, "url")}
                    className="absolute top-1 right-1 bg-red-500 text-white px-2 py-1 rounded-full text-sm"
                  >
                    ×
                  </button>
                </div>
              ))}

              {uploadedImages.map((file, index) => (
                <div
                  key={`uploaded-image-${index}`}
                  className="relative w-32 h-32 border rounded-lg overflow-hidden"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index, "file")}
                    className="absolute top-1 right-1 bg-red-500 text-white px-2 py-1 rounded-full text-sm"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full p-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-60 transition focus:outline-none focus:ring-2 focus:ring-red-500 col-span-2"
        >
          {submitting ? "Updating Car..." : "Update Car"}
        </button>
      </form>
    </div>
  );
}

export default function UpdateCarPage() {
  return (
    <PrivateRoute>
      <UpdateCarContent />
    </PrivateRoute>
  );
}
