import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { prisma } from "@/lib/prisma";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateBookingNumber() {
  const today = new Date().toISOString().split("T")[0].replace(/-/g, ""); // YYYYMMDD
  return `LM-${today}-${Date.now()}`;
}

export type BookingStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PROCESSING"
  | "READY FOR PICKUP"
  | "COMPLETED"
  | "CANCELLED"

export const statusColors: Record<BookingStatus, string> = {
  PENDING: "bg-yellow-600",
  ACCEPTED: "bg-blue-600",
  PROCESSING: "bg-purple-600",
  "READY FOR PICKUP": "bg-orange-600",
  COMPLETED: "bg-green-600",
  CANCELLED: "bg-red-600",
};

export const statusBadgeColors: Record<BookingStatus, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-purple-100 text-purple-700",
  "READY FOR PICKUP": "bg-orange-100 text-orange-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export type Service = {
  id: string
  name: string
  quantity: number
  actualQuantity: number | null
  price: number
}

export type Booking = {
  id: string
  customer: string
  services: Service[]
  total: number
  instructions: string
  status: BookingStatus
  createdAt: string
  paymentStatus: "UNPAID" | "PAID" | "PARTIAL"
  bookingNumber: string
  ownersNote?: string
}

export function mapBooking(b: any): Booking {
  return {
    id: b.id,
    customer: `${b.customer.firstName} ${b.customer.lastName}`,
    services: b.bookingServices.map((bs: any) => ({
      id: bs.service.id,
      name: bs.service.name,
      quantity: bs.quantity,
      actualQuantity: bs.actualQuantity ?? null,
      price: bs.price,
    })),
    total: b.total,
    instructions: b.instructions || "",
    status: b.status as BookingStatus, // 👈 enforce correct type
    createdAt: new Date(b.createdAt).toLocaleString(),
    paymentStatus: b.paymentStatus,
    bookingNumber: b.bookingNumber,
    ownersNote: b.ownersNote,
  }
}

