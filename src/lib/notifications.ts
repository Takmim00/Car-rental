import { getNotificationsCollection } from "@/lib/mongodb";
import type { AppNotification } from "@/types";

export async function createUserNotification(input: {
  userEmail: string;
  userUid?: string;
  title: string;
  message: string;
  type: AppNotification["type"];
  href?: string;
}) {
  try {
    const col = await getNotificationsCollection();
    const doc = {
      userEmail: input.userEmail.toLowerCase(),
      userUid: input.userUid || undefined,
      title: input.title,
      message: input.message,
      type: input.type,
      href: input.href || "/account",
      read: false,
      createdAt: new Date().toISOString(),
    };
    await col.insertOne(doc);
    return doc;
  } catch (err) {
    console.error("Failed to persist notification:", err);
    return null;
  }
}
