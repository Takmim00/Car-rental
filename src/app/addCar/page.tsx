"use client";

import axios from "axios";
import { UploadCloud, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";
import { useDropzone } from "react-dropzone";
import PrivateRoute from "@/components/PrivateRoute";
import {
  Button,
  Input,
  SelectField,
  TextareaField,
  carolaToast,
} from "@/components/ui";

const CLOUDINARY_CLOUD_NAME =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dlogratts";
const CLOUDINARY_UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "Car_rental";

function AddCarContent() {
  const router = useRouter();
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadedImages((prev) => [...prev, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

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

  const handleAddCar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      const uploadedUrls = (
        await Promise.all(uploadedImages.map((file) => uploadImage(file)))
      ).filter((url): url is string => Boolean(url));

      await axios.post("/api/add-car", {
        carModel: String(formData.get("carModel") || ""),
        dailyRentalPrice: Number(formData.get("dailyRentalPrice") || 0),
        availability: String(formData.get("availability") || "Available"),
        vehicleRegNumber: String(formData.get("vehicleRegNumber") || ""),
        features: String(formData.get("features") || "GPS"),
        description: String(formData.get("description") || ""),
        images: uploadedUrls,
        location: String(formData.get("location") || ""),
        brand: String(formData.get("brand") || "").trim() || undefined,
        category: String(formData.get("category") || "").trim() || undefined,
        seats: formData.get("seats") ? Number(formData.get("seats")) : undefined,
        fuel: String(formData.get("fuel") || "").trim() || undefined,
        transmission:
          String(formData.get("transmission") || "").trim() || undefined,
        powerHp: formData.get("powerHp")
          ? Number(formData.get("powerHp"))
          : undefined,
      });

      form.reset();
      setUploadedImages([]);
      carolaToast.success("Vehicle added to garage");
      router.push("/myCar");
    } catch (err) {
      const serverMsg = axios.isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;
      const msg = serverMsg || (err instanceof Error ? err.message : "Failed to add car");
      carolaToast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
      <section className="border border-hairline bg-surface p-5 sm:p-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Garage Intake
        </p>
        <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
          Add a New Vehicle
        </h1>
      </section>

      <form
        onSubmit={handleAddCar}
        className="mt-6 max-w-4xl space-y-6 border border-hairline bg-surface p-5 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input
            label="Car Model"
            name="carModel"
            required
            placeholder="e.g. Aurelia GT Coupé"
          />
          <Input
            label="Daily Rental Price (USD)"
            name="dailyRentalPrice"
            type="number"
            min={1}
            required
            placeholder="240"
          />
          <SelectField
            label="Availability"
            name="availability"
            defaultValue="Available"
            options={[
              { label: "Available", value: "Available" },
              { label: "Unavailable", value: "Unavailable" },
            ]}
          />
          <Input
            label="Vehicle Registration Number"
            name="vehicleRegNumber"
            placeholder="DHK-GT-402"
          />
          <SelectField
            label="Primary Feature"
            name="features"
            defaultValue="GPS"
            options={[
              { label: "GPS Navigation", value: "GPS" },
              { label: "Climate Control (AC)", value: "AC" },
            ]}
          />
          <Input
            label="Location Hub"
            name="location"
            required
            placeholder="Gulshan, Dhaka"
          />
          <Input
            label="Brand (Optional)"
            name="brand"
            placeholder="e.g. Porsche, BMW, Audi"
          />
          <SelectField
            label="Body Category"
            name="category"
            defaultValue="Grand Tourer"
            options={[
              { label: "Grand Tourer", value: "Grand Tourer" },
              { label: "Executive SUV", value: "Executive SUV" },
              { label: "Sedan", value: "Sedan" },
              { label: "Chauffeur", value: "Chauffeur" },
              { label: "Electric", value: "Electric" },
            ]}
          />
          <Input
            label="Seats (Optional)"
            name="seats"
            type="number"
            min={1}
            max={16}
            placeholder="4"
          />
          <SelectField
            label="Fuel Type"
            name="fuel"
            defaultValue="Petrol"
            options={[
              { label: "Petrol", value: "Petrol" },
              { label: "Hybrid", value: "Hybrid" },
              { label: "Electric", value: "Electric" },
              { label: "Diesel", value: "Diesel" },
            ]}
          />
          <SelectField
            label="Transmission"
            name="transmission"
            defaultValue="Automatic"
            options={[
              { label: "Automatic", value: "Automatic" },
              { label: "Manual", value: "Manual" },
            ]}
          />
          <Input
            label="Power (HP, Optional)"
            name="powerHp"
            type="number"
            min={50}
            max={2500}
            placeholder="450"
          />
        </div>

        <TextareaField
          label="Description"
          name="description"
          rows={4}
          required
          placeholder="Condition, drivetrain, luggage capacity, and cabin highlights..."
        />

        <div>
          <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Studio Images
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
              {isDragActive
                ? "Drop studio images here..."
                : "Drag & drop vehicle photos here, or click to select"}
            </p>
          </div>

          {uploadedImages.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {uploadedImages.map((file, idx) => (
                <div
                  key={`${file.name}-${idx}`}
                  className="relative h-24 w-32 border border-hairline bg-inset"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt="Preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Remove image"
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
          )}
        </div>

        <Button type="submit" fullWidth size="lg" loading={submitting}>
          Publish Vehicle
        </Button>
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
