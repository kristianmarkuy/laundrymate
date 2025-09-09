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
