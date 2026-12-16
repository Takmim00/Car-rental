import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getNotificationsCollection } from "@/lib/mongodb";

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const col = await getNotificationsCollection();
    const list = await col
      .find({ userEmail: session.email.toLowerCase() })
      .sort({ _id: -1 })
      .limit(40)
      .toArray();

    const unreadCount = list.filter((n) => !n.read).length;

    return NextResponse.json({
      notifications: list.map((n) => ({ ...n, _id: String(n._id) })),
      unreadCount,
    });
  } catch (error) {
    console.error("Notifications GET error:", error);
    return NextResponse.json(
      { message: "Failed to load notifications" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as { id?: string; markAll?: boolean };
    const col = await getNotificationsCollection();

    if (body.markAll) {
      await col.updateMany(
        { userEmail: session.email.toLowerCase(), read: false },
        { $set: { read: true } }
      );
      return NextResponse.json({ ok: true });
    }

    if (body.id && ObjectId.isValid(body.id)) {
      await col.updateOne(
        {
          _id: new ObjectId(body.id),
          userEmail: session.email.toLowerCase(),
        },
        { $set: { read: true } }
      );
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ message: "No target specified" }, { status: 400 });
  } catch (error) {
    console.error("Notifications PATCH error:", error);
    return NextResponse.json(
      { message: "Failed to update notifications" },
      { status: 500 }
    );
  }
}
