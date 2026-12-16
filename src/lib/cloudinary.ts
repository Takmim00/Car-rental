const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dlogratts";
const UPLOAD_PRESET =
  process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "Car_rental";

export async function uploadImage(file: File): Promise<string | null> {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: "POST", body: data }
  );
  if (!res.ok) return null;

  const json = (await res.json()) as { secure_url?: string; url?: string };
  return json.secure_url || json.url || null;
}

export async function uploadImages(files: File[]): Promise<string[]> {
  const urls = await Promise.all(files.map((f) => uploadImage(f)));
  return urls.filter((u): u is string => Boolean(u));
}
