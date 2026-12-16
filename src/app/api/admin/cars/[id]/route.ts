import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { normalizeCarRecord } from "@/lib/car-utils";
import { getCarsCollection } from "@/lib/mongodb";
import type { MaintenanceWindow } from "@/types";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid vehicle id" }, { status: 400 });
    }

    const body = (await request.json()) as {
      carModel?: string;
      dailyRentalPrice?: number;
      availability?: string;
      visibility?: "active" | "hidden" | "archived";
      location?: string;
      category?: string;
      seats?: number;
      fuel?: string;
      transmission?: string;
      deposit?: number;
      addMaintenanceWindow?: {
        startDate: string;
        endDate: string;
        reason: string;
      };
      removeMaintenanceId?: string;
    };

    const col = await getCarsCollection();
    const existing = await col.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ message: "Vehicle not found" }, { status: 404 });
    }

    const updates: Record<string, unknown> = {};
    if (body.carModel) updates.carModel = body.carModel.trim();
    if (typeof body.dailyRentalPrice === "number" && body.dailyRentalPrice > 0) {
      updates.dailyRentalPrice = body.dailyRentalPrice;
    }
    if (body.availability) updates.availability = body.availability;
    if (body.visibility) updates.visibility = body.visibility;
    if (body.location) updates.location = body.location.trim();
    if (body.category) updates.category = body.category;
    if (typeof body.seats === "number") updates.seats = body.seats;
    if (body.fuel) updates.fuel = body.fuel;
    if (body.transmission) updates.transmission = body.transmission;
    if (typeof body.deposit === "number") updates.deposit = body.deposit;

    let windows: MaintenanceWindow[] = Array.isArray(
      existing.maintenanceWindows
    )
      ? existing.maintenanceWindows
      : [];

    if (body.addMaintenanceWindow) {
      const mw: MaintenanceWindow = {
        id: `mw-${Date.now()}`,
        startDate: body.addMaintenanceWindow.startDate,
        endDate: body.addMaintenanceWindow.endDate,
        reason: body.addMaintenanceWindow.reason || "Scheduled Inspection",
      };
      windows = [...windows, mw];
      updates.maintenanceWindows = windows;
    }

    if (body.removeMaintenanceId) {
      windows = windows.filter((w) => w.id !== body.removeMaintenanceId);
      updates.maintenanceWindows = windows;
    }

    if (Object.keys(updates).length > 0) {
      await col.updateOne({ _id: new ObjectId(id) }, { $set: updates });
    }

    const updated = await col.findOne({ _id: new ObjectId(id) });
    return NextResponse.json({
      car: updated
        ? normalizeCarRecord(updated as unknown as Record<string, unknown>)
        : null,
    });
  } catch (error) {
    console.error("Admin car PATCH error:", error);
    return NextResponse.json(
      { message: "Failed to update vehicle" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid vehicle id" }, { status: 400 });
    }
    const col = await getCarsCollection();
    const res = await col.deleteOne({ _id: new ObjectId(id) });
    if (res.deletedCount === 0) {
      return NextResponse.json({ message: "Vehicle not found" }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Admin car DELETE error:", error);
    return NextResponse.json(
      { message: "Failed to delete vehicle" },
      { status: 500 }
    );
  }
}
