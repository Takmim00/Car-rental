"use client";

import axios from "axios";
import { UploadCloud, X } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";
import { useDropzone } from "react-dropzone";
import PrivateRoute from "@/components/PrivateRoute";
import {
  Button,
  Input,
  SelectField,
  Skeleton,
  TextareaField,
  carolaToast,
} from "@/components/ui";
import { normalizeCarImage } from "@/lib/format";
import type { Car } from "@/types";

const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dlogratts";
const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "Car_rental";

function UpdateCarContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [car, setCar] = useState<Partial<Car>>({});
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState("Available");
  const [features, setFeatures] = useState("GPS");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedImages((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const { data } = await axios.get<Car>(`/api/car/${id}`);
        setCar(data);
        setImageUrls(data.images || []);
        if (data.availability) setAvailability(data.availability);
        if (data.features) setFeatures(data.features);
      } catch {
        carolaToast.error("Could not load vehicle record.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [id]);

  const uploadImage = async (file: File): Promise<string | null> => {
    const imgData = new FormData();
    imgData.append("file", file);
    imgData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    imgData.append("cloud_name", CLOUDINARY_CLOUD_NAME);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: imgData }
    );
    const data = (await res.json()) as { secure_url?: string; url?: string };
    return data.secure_url || data.url || null;
  };

  const handleUpdateCar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const uploadedUrls = (
        await Promise.all(uploadedImages.map((file) => uploadImage(file)))
      ).filter((url): url is string => Boolean(url));

      const updatedImages = [...imageUrls, ...uploadedUrls];

      await axios.put(`/api/updateCars/${id}`, {
        carModel: String(formData.get("carModel") || ""),
        dailyRentalPrice: Number(formData.get("dailyRentalPrice") || 0),
        availability,
        vehicleRegNumber: String(formData.get("vehicleRegNumber") || ""),
        features,
        description: String(formData.get("description") || ""),
        images: updatedImages,
        location: String(formData.get("location") || ""),
        bookingCount: car.bookingCount ?? 0,
        dateAdded: car.dateAdded || new Date().toISOString(),
        bookingStatus: car.bookingStatus ?? "pending",
      });

      carolaToast.success("Vehicle updated");
      router.push("/myCar");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update car";
      carolaToast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <section className="border-b border-hairline px-4 py-10 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Vehicle Dossier
        </p>
        <h1 className="mt-2 font-display text-5xl text-ink">
          Update {car.carModel || "Vehicle"}
        </h1>
      </section>

      <form
        onSubmit={handleUpdateCar}
        className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-8"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input
            label="Car Model"
            name="carModel"
            required
            defaultValue={car.carModel || ""}
          />
          <Input
            label="Daily Rental Price (USD)"
            name="dailyRentalPrice"
            type="number"
            min={1}
            required
            defaultValue={car.dailyRentalPrice ?? ""}
          />
          <SelectField
            label="Availability"
            name="availability"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            options={[
              { label: "Available", value: "Available" },
              { label: "Unavailable", value: "Unavailable" },
            ]}
          />
          <Input
            label="Vehicle Registration Number"
            name="vehicleRegNumber"
            required
            defaultValue={car.vehicleRegNumber || ""}
          />
          <SelectField
            label="Primary Feature"
            name="features"
            value={features}
            onChange={(e) => setFeatures(e.target.value)}
            options={[
              { label: "GPS Navigation", value: "GPS" },
              { label: "Climate Control (AC)", value: "AC" },
            ]}
          />
          <Input
            label="Location Hub"
            name="location"
            required
            defaultValue={car.location || ""}
          />
        </div>

        <TextareaField
          label="Description"
          name="description"
          rows={4}
          defaultValue={car.description || ""}
        />

        <div>
          <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Images
          </span>
          <div
            {...getRootProps()}
            className={`mt-1.5 flex cursor-pointer flex-col items-center justify-center border border-dashed p-8 text-center transition-colors ${
              isDragActive
                ? "border-ember bg-ember-subtle"
                : "border-hairline bg-surface hover:border-border-strong"
            }`}
          >
            <input {...getInputProps()} />
            <UploadCloud className="mb-2 h-6 w-6 text-ember-text" aria-hidden="true" />
            <p className="text-sm text-silver">
              Drag &amp; drop additional images, or click to select
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            {imageUrls.map((url, idx) => (
              <div
                key={`existing-${idx}`}
                className="relative h-24 w-32 border border-hairline bg-inset"
              >
                <img
                  src={normalizeCarImage(url)}
                  alt="Vehicle"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove existing image"
                  onClick={() =>
                    setImageUrls((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center bg-ember text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}

            {uploadedImages.map((file, idx) => (
              <div
                key={`new-${idx}`}
                className="relative h-24 w-32 border border-hairline bg-inset"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove uploaded image"
                  onClick={() =>
                    setUploadedImages((prev) =>
                      prev.filter((_, i) => i !== idx)
                    )
                  }
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center bg-ember text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Save Vehicle Changes
        </Button>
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
