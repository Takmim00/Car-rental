"use client";

import axios from "axios";
import { ImagePlus, Sparkles, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
import PageHeader from "@/components/ui/PageHeader";
import { uploadImages } from "@/lib/cloudinary";
import { CAR_FEATURES, CAR_TYPES, cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";

function AddCarContent() {
  const router = useRouter();
  const { user } = useAuth();
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    "GPS",
    "AC",
  ]);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedImages((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
  });

  const handleRemoveImage = (index: number) => {
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleFeature = (feature: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((f) => f !== feature)
        : [...prev, feature]
    );
  };

  const handleAddCar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const carModel = String(formData.get("carModel") || "");
      const carType = String(formData.get("carType") || "Luxury");
      const dailyRentalPrice = Number(formData.get("dailyRentalPrice") || 0);
      const availability = String(formData.get("availability") || "Available");
      const vehicleRegNumber = String(formData.get("vehicleRegNumber") || "");
      const location = String(formData.get("location") || "");
      const seats = Number(formData.get("seats") || 4);
      const transmission = String(formData.get("transmission") || "Automatic");
      const fuelType = String(formData.get("fuelType") || "Petrol");
      const description = String(formData.get("description") || "");

      const uploadedUrls =
        uploadedImages.length > 0 ? await uploadImages(uploadedImages) : [];

      const addCar = {
        carModel,
        carType,
        dailyRentalPrice,
        availability,
        vehicleRegNumber,
        features: selectedFeatures.join(", "),
        description,
        images: uploadedUrls,
        location,
        seats,
        transmission,
        fuelType,
        bookingCount: 0,
        name: user?.displayName ?? null,
        email: user?.email ?? null,
        dateAdded: new Date().toISOString(),
        bookingStatus: "pending",
      };

      await axios.post("/api/add-car", addCar);
      form.reset();
      setUploadedImages([]);
      toast.success("Vehicle added to your garage!");
      router.push("/myCar");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to add vehicle";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-28">
      <PageHeader
        eyebrow="Owner studio"
        title={
          <>
            List your <em className="text-gold-gradient italic">vehicle.</em>
          </>
        }
        description="Add your luxury car to the Carola collection with full specifications, high-resolution imagery and daily pricing."
      />

      <section className="container-lux">
        <form
          onSubmit={handleAddCar}
          className="card-lux mx-auto max-w-4xl space-y-8 p-7 sm:p-10"
        >
          {/* Basic Info */}
          <div>
            <h2 className="font-display text-2xl">Vehicle identity</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label-lux">Car model</label>
                <input
                  type="text"
                  name="carModel"
                  placeholder="e.g. Porsche 911 Carrera S"
                  className="input-lux"
                  required
                />
              </div>

              <div>
                <label className="label-lux">Body style</label>
                <select name="carType" defaultValue="Luxury" className="input-lux">
                  {CAR_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-lux">Daily rental price ($)</label>
                <input
                  type="number"
                  name="dailyRentalPrice"
                  placeholder="250"
                  min={1}
                  className="input-lux"
                  required
                />
              </div>

              <div>
                <label className="label-lux">Availability</label>
                <select
                  name="availability"
                  defaultValue="Available"
                  className="input-lux"
                >
                  <option value="Available">Available</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>

              <div>
                <label className="label-lux">City / Location</label>
                <input
                  type="text"
                  name="location"
                  placeholder="e.g. Gulshan, Dhaka"
                  className="input-lux"
                  required
                />
              </div>

              <div>
                <label className="label-lux">Registration number</label>
                <input
                  type="text"
                  name="vehicleRegNumber"
                  placeholder="e.g. DHA-METRO-9110"
                  className="input-lux"
                />
              </div>
            </div>
          </div>

          <div className="divider-gold" />

          {/* Specs */}
          <div>
            <h2 className="font-display text-2xl">Specifications</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <div>
                <label className="label-lux">Seats</label>
                <input
                  type="number"
                  name="seats"
                  defaultValue={4}
                  min={1}
                  max={12}
                  className="input-lux"
                />
              </div>

              <div>
                <label className="label-lux">Transmission</label>
                <select
                  name="transmission"
                  defaultValue="Automatic"
                  className="input-lux"
                >
                  <option value="Automatic">Automatic</option>
                  <option value="Dual-Clutch">Dual-Clutch</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>

              <div>
                <label className="label-lux">Fuel type</label>
                <select
                  name="fuelType"
                  defaultValue="Petrol"
                  className="input-lux"
                >
                  <option value="Petrol">Petrol</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Electric">Electric</option>
                  <option value="Diesel">Diesel</option>
                </select>
              </div>
            </div>
          </div>

          <div className="divider-gold" />

          {/* Features Multi-Select */}
          <div>
            <h2 className="font-display text-2xl">Signature features</h2>
            <p className="mt-1 text-xs text-mist">
              Select all amenities included with this vehicle.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {CAR_FEATURES.map((feature) => {
                const active = selectedFeatures.includes(feature);
                return (
                  <button
                    key={feature}
                    type="button"
                    onClick={() => toggleFeature(feature)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs transition-all",
                      active
                        ? "border border-gold-500 bg-gold-500/20 font-medium text-gold-200"
                        : "border border-white/10 bg-white/[0.02] text-mist hover:border-gold-500/40 hover:text-ivory"
                    )}
                  >
                    <Sparkles size={12} />
                    {feature}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="label-lux">Editorial description</label>
            <textarea
              name="description"
              rows={4}
              placeholder="Describe the driving feel, interior trim, and concierge highlights…"
              className="input-lux"
              required
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="label-lux">Vehicle gallery</label>
            <div
              {...getRootProps()}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-10 text-center transition-all",
                isDragActive
                  ? "border-gold-400 bg-gold-500/10"
                  : "border-gold-500/30 bg-white/[0.02] hover:border-gold-500/60"
              )}
            >
              <input {...getInputProps()} />
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-500/30 bg-gold-500/10 text-gold-300">
                <ImagePlus size={22} />
              </span>
              <p className="mt-4 text-sm text-ivory">
                {isDragActive
                  ? "Drop your photos here…"
                  : "Drag & drop high-res photos, or click to browse"}
              </p>
              <p className="mt-1 text-xs text-mist">
                Supports JPG, PNG, WebP · Uploaded securely to Cloudinary
              </p>
            </div>

            {uploadedImages.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-4">
                {uploadedImages.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="relative h-28 w-36 overflow-hidden rounded-2xl border border-white/15"
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      aria-label="Remove image"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-ivory hover:bg-red-500"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold w-full !py-4"
          >
            {submitting ? "Publishing vehicle…" : "Publish to Carola fleet"}
          </button>
        </form>
      </section>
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
