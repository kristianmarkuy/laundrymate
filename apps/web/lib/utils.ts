import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { prisma } from "@/lib/prisma";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function generateBookingNumber() {
  const today = new Date().toISOString().split("T")[0].replace(/-/g, ""); // YYYYMMDD

  // Count existing bookings today
  const count = await prisma.booking.count({
    where: {
      createdAt: {
        gte: new Date(new Date().setHours(0, 0, 0, 0)),
        lt: new Date(new Date().setHours(23, 59, 59, 999)),
      },
    },
  });

  const sequence = String(count + 1).padStart(3, "0");

  return `LM-${today}-${sequence}`; // e.g. LM-20250901-001
}

export type BookingStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PROCESSING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED"

export const statusColors: Record<BookingStatus, string> = {
  PENDING: "bg-yellow-600",
  ACCEPTED: "bg-blue-600",
  PROCESSING: "bg-purple-600",
  READY: "bg-orange-600",
  COMPLETED: "bg-green-600",
  CANCELLED: "bg-red-600",
}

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
  }
}

