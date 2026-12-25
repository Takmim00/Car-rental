import { differenceInCalendarDays, differenceInHours, startOfDay } from "date-fns";
import { ObjectId } from "mongodb";
import { parsePrice } from "@/lib/format";
import { intervalsOverlap } from "@/lib/car-utils";
import {
  getBookingsCollection,
  getCarsCollection,
  getCouponsCollection,
} from "@/lib/mongodb";
import {
  ADDONS_CATALOG,
  CHAUFFEUR_DAILY_RATE_USD,
  DEFAULT_SECURITY_DEPOSIT_USD,
  TAX_RATE,
} from "@/lib/pricing-constants";
import type {
  Booking,
  BookingPricing,
  BookingPricingAddon,
  Car,
  CouponRecord,
  MaintenanceWindow,
} from "@/types";

export const BUILTIN_COUPONS: Omit<CouponRecord, "_id" | "createdAt">[] = [
  {
    code: "NOCTURNE10",
    discountType: "percent",
    value: 10,
    minDays: 1,
    active: true,
    description: "10% Winter Night-Garage privilege on any rental duration.",
  },
  {
    code: "ATELIER10",
    discountType: "percent",
    value: 10,
    minDays: 1,
    active: true,
    description: "10% Atelier welcome privilege on any rental duration.",
  },
  {
    code: "WEEKEND15",
    discountType: "percent",
    value: 15,
    minDays: 3,
    active: true,
    description: "15% off grand touring escapes of 3 days or longer.",
  },
  {
    code: "CHAUFFEUR20",
    discountType: "fixed",
    value: 20,
    minDays: 1,
    chauffeurOnly: true,
    active: true,
    description: "$20 off any chauffeur-driven transfer or itinerary.",
  },
  {
    code: "CHAUFFEUR50",
    discountType: "fixed",
    value: 50,
    minDays: 1,
    chauffeurOnly: true,
    active: true,
    description: "$50 credit toward any chauffeur-driven itinerary.",
  },
];

export interface ResolvedCouponResult {
  appliedCode: string | null;
  discountAmount: number;
  message: string | null;
  valid: boolean;
}

export async function resolveCoupon(params: {
  couponCode?: string | null;
  days: number;
  withDriver: boolean;
  eligibleSubtotal: number;
}): Promise<ResolvedCouponResult> {
  const raw = String(params.couponCode || "").trim().toUpperCase();
  if (!raw) {
    return { appliedCode: null, discountAmount: 0, message: null, valid: true };
  }

  let coupon: Omit<CouponRecord, "_id" | "createdAt"> | CouponRecord | null = null;
  try {
    const couponsCol = await getCouponsCollection();
    const dbCoupon = await couponsCol.findOne({ code: raw });
    if (dbCoupon) {
      coupon = dbCoupon as unknown as CouponRecord;
    }
  } catch {
    // fallback to built-ins
  }

  if (!coupon) {
    coupon = BUILTIN_COUPONS.find((c) => c.code === raw) || null;
  }

  if (!coupon || !coupon.active) {
    return {
      appliedCode: null,
      discountAmount: 0,
      message: "Promo code not recognized or inactive.",
      valid: false,
    };
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return {
      appliedCode: null,
      discountAmount: 0,
      message: "Promo code has expired.",
      valid: false,
    };
  }

  if (
    typeof coupon.usageLimit === "number" &&
    typeof coupon.usedCount === "number" &&
    coupon.usedCount >= coupon.usageLimit
  ) {
    return {
      appliedCode: null,
      discountAmount: 0,
      message: "Promo code redemption limit reached.",
      valid: false,
    };
  }

  if (coupon.minDays && params.days < coupon.minDays) {
    return {
      appliedCode: null,
      discountAmount: 0,
      message: `${raw} requires at least ${coupon.minDays} rental days.`,
      valid: false,
    };
  }

  if (coupon.chauffeurOnly && !params.withDriver) {
    return {
      appliedCode: null,
      discountAmount: 0,
      message: `${raw} applies only when Private Chauffeur is selected.`,
      valid: false,
    };
  }

  const rawDiscount =
    coupon.discountType === "percent"
      ? (params.eligibleSubtotal * coupon.value) / 100
      : coupon.value;
  const discountAmount = Math.min(
    params.eligibleSubtotal,
    Math.round(rawDiscount * 100) / 100
  );

  return {
    appliedCode: raw,
    discountAmount,
    message: coupon.description || `${raw} applied.`,
    valid: true,
  };
}

export async function calculateServerBookingPrice(params: {
  car: Pick<Car, "dailyRentalPrice" | "deposit">;
  pickupAt: string;
  returnAt: string;
  withDriver?: boolean;
  addonIds?: string[];
  couponCode?: string | null;
}): Promise<{ pricing: BookingPricing; coupon: ResolvedCouponResult }> {
  const start = new Date(params.pickupAt);
  const end = new Date(params.returnAt);
  const days = Math.max(
    1,
    differenceInCalendarDays(startOfDay(end), startOfDay(start))
  );

  const dailyRate = Math.max(1, parsePrice(params.car.dailyRentalPrice));
  const baseAmount = Math.round(days * dailyRate * 100) / 100;
  const driverAmount = params.withDriver
    ? Math.round(days * CHAUFFEUR_DAILY_RATE_USD * 100) / 100
    : 0;

  const selectedIds = Array.isArray(params.addonIds) ? params.addonIds : [];
  const addons: BookingPricingAddon[] = ADDONS_CATALOG.filter((item) =>
    selectedIds.includes(item.id)
  ).map((item) => ({
    id: item.id,
    name: item.name,
    unitPrice: item.unitPrice,
    perDay: item.perDay,
    amount: Math.round((item.perDay ? item.unitPrice * days : item.unitPrice) * 100) / 100,
  }));

  const addonsAmount =
    Math.round(addons.reduce((sum, item) => sum + item.amount, 0) * 100) / 100;
  const preDiscountSubtotal = baseAmount + driverAmount + addonsAmount;

  const coupon = await resolveCoupon({
    couponCode: params.couponCode,
    days,
    withDriver: Boolean(params.withDriver),
    eligibleSubtotal: preDiscountSubtotal,
  });

  const taxableAmount = Math.max(0, preDiscountSubtotal - coupon.discountAmount);
  const taxAmount = Math.round(taxableAmount * TAX_RATE * 100) / 100;
  const depositAmount =
    typeof params.car.deposit === "number" && params.car.deposit >= 0
      ? params.car.deposit
      : DEFAULT_SECURITY_DEPOSIT_USD;
  const totalAmount = Math.round((taxableAmount + taxAmount) * 100) / 100;

  return {
    pricing: {
      days,
      dailyRate,
      baseAmount,
      driverAmount,
      addons,
      addonsAmount,
      discountCode: coupon.appliedCode,
      discountAmount: coupon.discountAmount,
      taxAmount,
      depositAmount,
      totalAmount,
      currency: "USD",
    },
    coupon,
  };
}

export async function hasCarDateConflict(params: {
  carId: string;
  pickupMs: number;
  returnMs: number;
  excludeBookingId?: string;
}): Promise<{ conflict: boolean; reason?: string }> {
  if (!ObjectId.isValid(params.carId)) {
    return { conflict: true, reason: "Invalid vehicle reference." };
  }

  const [carsCol, bookingsCol] = await Promise.all([
    getCarsCollection(),
    getBookingsCollection(),
  ]);

  const car = await carsCol.findOne({ _id: new ObjectId(params.carId) });
  if (!car) {
    return { conflict: true, reason: "Vehicle could not be found." };
  }

  if (String(car.availability || "").toLowerCase() === "unavailable") {
    return { conflict: true, reason: "This vehicle is marked currently unavailable." };
  }

  const maintenanceWindows: MaintenanceWindow[] = Array.isArray(
    car.maintenanceWindows
  )
    ? car.maintenanceWindows
    : [];

  for (const win of maintenanceWindows) {
    const wStart = new Date(win.startDate).getTime();
    const wEnd = new Date(win.endDate).getTime();
    if (
      Number.isFinite(wStart) &&
      Number.isFinite(wEnd) &&
      intervalsOverlap(params.pickupMs, params.returnMs, wStart, wEnd)
    ) {
      return {
        conflict: true,
        reason: `Scheduled workshop maintenance overlaps (${win.reason || "Service"}).`,
      };
    }
  }

  const filter: Record<string, unknown> = {
    carId: params.carId,
    status: { $nin: ["Canceled", "Cancelled", "canceled", "cancelled"] },
    timelineStatus: { $nin: ["cancelled", "returned", "completed"] },
  };
  if (params.excludeBookingId && ObjectId.isValid(params.excludeBookingId)) {
    filter._id = { $ne: new ObjectId(params.excludeBookingId) };
  }

  const existingBookings = await bookingsCol.find(filter).toArray();
  for (const existing of existingBookings) {
    const bStart = new Date(existing.pickupAt || existing.startDate || "").getTime();
    const bEnd = new Date(existing.returnAt || existing.endDate || "").getTime();
    if (
      Number.isFinite(bStart) &&
      Number.isFinite(bEnd) &&
      intervalsOverlap(params.pickupMs, params.returnMs, bStart, bEnd)
    ) {
      return {
        conflict: true,
        reason: "Selected dates overlap an existing reservation for this vehicle.",
      };
    }
  }

  return { conflict: false };
}

export function canCustomerModifyBooking(booking: Pick<Booking, "pickupAt" | "startDate" | "timelineStatus" | "status">): {
  allowed: boolean;
  hoursUntilPickup: number;
  reason?: string;
} {
  const statusLower = String(booking.timelineStatus || booking.status || "").toLowerCase();
  if (
    ["picked_up", "on_trip", "returned", "completed", "cancelled", "canceled"].includes(
      statusLower
    )
  ) {
    return {
      allowed: false,
      hoursUntilPickup: 0,
      reason: `Booking cannot be modified once ${statusLower}.`,
    };
  }

  const pickupStr = booking.pickupAt || booking.startDate;
  if (!pickupStr) {
    return { allowed: true, hoursUntilPickup: 999 };
  }

  const pickupDate = new Date(pickupStr);
  if (Number.isNaN(pickupDate.getTime())) {
    return { allowed: true, hoursUntilPickup: 999 };
  }

  const hoursUntilPickup = differenceInHours(pickupDate, new Date());
  if (hoursUntilPickup < 24) {
    return {
      allowed: false,
      hoursUntilPickup,
      reason:
        "Self-service cancellation and rescheduling require at least 24 hours notice prior to pickup. Please contact concierge.",
    };
  }

  return { allowed: true, hoursUntilPickup };
}

export function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "CRL-";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
