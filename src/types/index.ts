export interface Car {
  _id: string;
  carModel: string;
  carType?: string;
  dailyRentalPrice: number | string;
  availability: "Available" | "Unavailable" | string;
  vehicleRegNumber?: string;
  features?: string;
  description: string;
  images: string[];
  location: string;
  seats?: number;
  transmission?: string;
  fuelType?: string;
  bookingCount: number;
  name?: string | null;
  email?: string | null;
  dateAdded: string;
  bookingStatus?: string;
}

export type NewCarPayload = Omit<Car, "_id">;

export interface Booking {
  _id: string;
  carId: string;
  userEmail: string;
  carModel: string;
  dailyRentalPrice: number | string;
  bookingDate?: string;
  startDate?: string;
  endDate?: string;
  totalDays?: number;
  totalPrice?: number;
  image?: string;
  status: "Pending" | "Confirmed" | "Canceled" | string;
}

export type NewBookingPayload = Omit<Booking, "_id">;

export interface AppUser {
  uid?: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface JwtUserPayload {
  email: string;
}
