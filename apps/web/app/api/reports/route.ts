import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // adjust import based on your project setup

export async function GET() {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        customer: true,
        bookingServices: {
          include: {
            service: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const data = bookings.map((b) => ({
      id: b.bookingNumber,
      customerName: `${b.customer.firstName} ${b.customer.lastName}`,
      phone: b.customer.mobileNumber || "N/A",
      services: b.bookingServices.map((bs) => ({
        name: bs.service.name,
        category: bs.service.category,
        quantity: bs.quantity,
        price: bs.price,
      })),
      amount: b.total,
      status: b.status.toLowerCase(),
      orderDate: b.createdAt,
      completedDate: b.status === "COMPLETED" ? b.updatedAt : null,
      paymentStatus: "paid", // (add real payment integration later if needed)
    }));

    return NextResponse.json({ data });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}
