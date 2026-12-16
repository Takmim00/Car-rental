export type UserRole = "customer" | "admin" | "driver" | "host";

export type BookingTimelineStatus =
  | "requested"
  | "confirmed"
  | "picked_up"
  | "on_trip"
  | "returned"
  | "completed"
  | "cancelled";

export interface MaintenanceWindow {
  id: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface Car {
  _id: string;
  carModel: string;
  carType?: string;
  brand?: string;
  category?: string;
  seats?: number;
  doors?: number;
  fuel?: string;
  transmission?: string;
  year?: number;
  powerHp?: number;
  deposit?: number;
  dailyRentalPrice: number | string;
  availability: "Available" | "Unavailable" | string;
  visibility?: "active" | "hidden" | "archived";
  status?: "active" | "maintenance" | "retired";
  maintenanceWindows?: MaintenanceWindow[];
  ratingAvg?: number;
  ratingCount?: number;
  vehicleRegNumber?: string;
  features?: string;
  description: string;
  images: string[];
  location: string;
  bookingCount: number;
  name?: string | null;
  email?: string | null;
  ownerUid?: string | null;
  dateAdded: string;
  bookingStatus?: string;
}

export type NewCarPayload = Omit<Car, "_id">;

export interface BookingPricingAddon {
  id: string;
  name: string;
  unitPrice: number;
  perDay: boolean;
  amount: number;
}

export interface BookingPricing {
  days: number;
  dailyRate: number;
  baseAmount: number;
  driverAmount: number;
  addons: BookingPricingAddon[];
  addonsAmount: number;
  discountCode?: string | null;
  discountAmount: number;
  taxAmount: number;
  depositAmount: number;
  totalAmount: number;
  currency: "USD";
}

export interface BookingStatusHistoryEntry {
  status: BookingTimelineStatus;
  at: string;
  byEmail?: string;
  note?: string;
}

export interface Booking {
  _id: string;
  bookingCode?: string;
  carId: string;
  userEmail: string;
  userUid?: string;
  carModel: string;
  dailyRentalPrice: number | string;
  bookingDate?: string;
  startDate?: string;
  endDate?: string;
  pickupAt?: string;
  returnAt?: string;
  pickupLocation?: string;
  returnLocation?: string;
  withDriver?: boolean;
  addons?: string[];
  couponCode?: string | null;
  pricing?: BookingPricing;
  paymentMethod?: "stripe" | "cash";
  paymentStatus?: "unpaid" | "pending" | "paid" | "refunded" | "failed";
  stripeSessionId?: string | null;
  driverDetails?: {
    fullName: string;
    phone: string;
    flightNumber?: string;
    notes?: string;
  };
  driverUid?: string | null;
  timelineStatus?: BookingTimelineStatus;
  statusHistory?: BookingStatusHistoryEntry[];
  image?: string;
  status: "Pending" | "Confirmed" | "Canceled" | string;
}

export type NewBookingPayload = Omit<Booking, "_id">;

export interface AppUser {
  uid?: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role?: UserRole;
  phone?: string;
  savedCarIds?: string[];
}

export interface JwtUserPayload {
  uid?: string;
  email: string;
  role?: UserRole;
}
