"use client";

import axios from "axios";
import { ArrowLeft, ImagePlus, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import PrivateRoute from "@/components/PrivateRoute";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import { uploadImages } from "@/lib/cloudinary";
import {
  CAR_FEATURES,
  CAR_TYPES,
  cn,
  normalizeImageUrl,
  parseFeatures,
} from "@/lib/utils";
import type { Car } from "@/types";

function UpdateCarContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [carModel, setCarModel] = useState<string>("");
  const [carType, setCarType] = useState<string>("Luxury");
  const [dailyRentalPrice, setDailyRentalPrice] = useState<string>("");
  const [availability, setAvailability] = useState<string>("Available");
  const [vehicleRegNumber, setVehicleRegNumber] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [seats, setSeats] = useState<number>(4);
  const [transmission, setTransmission] = useState<string>("Automatic");
  const [fuelType, setFuelType] = useState<string>("Petrol");
  const [description, setDescription] = useState<string>("");
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [meta, setMeta] = useState<{
    bookingCount: number;
    email: string | null;
    bookingStatus: string;
  }>({ bookingCount: 0, email: null, bookingStatus: "pending" });

  useEffect(() => {
    if (!id) return;
    let active = true;
    axios
      .get<Car>(`/api/car/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setCarModel(data.carModel || "");
        setCarType(data.carType || "Luxury");
        setDailyRentalPrice(String(data.dailyRentalPrice ?? ""));
        setAvailability(data.availability || "Available");
        setVehicleRegNumber(data.vehicleRegNumber || "");
        setLocation(data.location || "");
        setSeats(data.seats || 4);
        setTransmission(data.transmission || "Automatic");
        setFuelType(data.fuelType || "Petrol");
        setDescription(data.description || "");
        setSelectedFeatures(parseFeatures(data.features));
        setImageUrls(data.images || []);
        setMeta({
          bookingCount: data.bookingCount ?? 0,
          email: data.email ?? null,
          bookingStatus: data.bookingStatus ?? "pending",
        });
      })
      .catch((error) => {
        console.error("Error fetching car:", error);
        toast.error("Unable to load vehicle details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedImages((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
  });

  const handleRemoveImage = (index: number, type: "url" | "file") => {
    if (type === "url") {
      setImageUrls((prev) => prev.filter((_, i) => i !== index));
    } else {
      setUploadedImages((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const toggleFeature = (feature: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((f) => f !== feature)
        : [...prev, feature]
    );
  };

  const handleUpdateCar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);

    try {
      const newlyUploaded =
        uploadedImages.length > 0 ? await uploadImages(uploadedImages) : [];
      const updatedImageUrls = [...imageUrls, ...newlyUploaded];

      const updatePayload = {
        carModel,
        carType,
        dailyRentalPrice: Number(dailyRentalPrice),
        availability,
        vehicleRegNumber,
        features: selectedFeatures.join(", "),
        description,
        images: updatedImageUrls,
        location,
        seats,
        transmission,
        fuelType,
        bookingCount: meta.bookingCount,
        ...(meta.email ? { email: meta.email } : {}),
        dateAdded: new Date().toISOString(),
        bookingStatus: meta.bookingStatus,
      };

      await axios.put(`/api/updateCars/${id}`, updatePayload);
      setImageUrls(updatedImageUrls);
      setUploadedImages([]);
      toast.success("Vehicle details updated!");
      router.push("/myCar");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update vehicle";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <Spinner className="min-h-[60vh]" />;
  }

  return (
    <div className="pb-28">
      <PageHeader
        eyebrow="Owner studio"
        title={
          <>
            Refine <span className="text-gold-gradient">vehicle</span>{" "}
            details.
          </>
        }
        description="Keep specifications, gallery imagery, and daily pricing accurate for Carola members."
        actions={
          <Link href="/myCar" className="btn-outline">
            <ArrowLeft size={15} /> Back to garage
          </Link>
        }
      />

      <section className="container-lux">
        <form
          onSubmit={handleUpdateCar}
          className="card-lux mx-auto max-w-4xl space-y-8 p-7 sm:p-10"
        >
          <div>
            <h2 className="font-display text-2xl">Vehicle identity</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label-lux">Car model</label>
                <input
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  className="input-lux"
                  required
                />
              </div>

              <div>
                <label className="label-lux">Body style</label>
                <select
                  value={carType}
                  onChange={(e) => setCarType(e.target.value)}
                  className="input-lux"
                >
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
                  value={dailyRentalPrice}
                  onChange={(e) => setDailyRentalPrice(e.target.value)}
                  min={1}
                  className="input-lux"
                  required
                />
              </div>

              <div>
                <label className="label-lux">Availability</label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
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
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="input-lux"
                  required
                />
              </div>

              <div>
                <label className="label-lux">Registration number</label>
                <input
                  type="text"
                  value={vehicleRegNumber}
                  onChange={(e) => setVehicleRegNumber(e.target.value)}
                  className="input-lux"
                  required
                />
              </div>
            </div>
          </div>

          <div className="divider-gold" />

          <div>
            <h2 className="font-display text-2xl">Specifications</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <div>
                <label className="label-lux">Seats</label>
                <input
                  type="number"
                  value={seats}
                  onChange={(e) => setSeats(Number(e.target.value) || 4)}
                  min={1}
                  max={12}
                  className="input-lux"
                />
              </div>

              <div>
                <label className="label-lux">Transmission</label>
                <select
                  value={transmission}
                  onChange={(e) => setTransmission(e.target.value)}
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
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value)}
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

          <div>
            <h2 className="font-display text-2xl">Signature features</h2>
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

          <div>
            <label className="label-lux">Editorial description</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-lux"
            />
          </div>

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
                  : "Drag & drop additional photos, or click to select"}
              </p>
              <p className="mt-1 text-xs text-mist">Supports JPG, PNG, WebP</p>
            </div>

            {(imageUrls.length > 0 || uploadedImages.length > 0) && (
              <div className="mt-5 flex flex-wrap gap-4">
                {imageUrls.map((url, index) => (
                  <div
                    key={`image-url-${index}`}
                    className="relative h-28 w-36 overflow-hidden rounded-2xl border border-white/15"
                  >
                    <img
                      src={normalizeImageUrl(url)}
                      alt="Uploaded"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index, "url")}
                      aria-label="Remove image"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-ivory hover:bg-red-500"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}

                {uploadedImages.map((file, index) => (
                  <div
                    key={`uploaded-image-${index}`}
                    className="relative h-28 w-36 overflow-hidden rounded-2xl border border-gold-500/40"
                  >
                    <img
                      src={URL.createObjectURL(file)}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index, "file")}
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
            {submitting ? "Saving changes…" : "Save changes"}
          </button>
        </form>
      </section>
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
