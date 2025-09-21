export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

export async function GET() {
  try {
    // get logged-in user
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // find owner
    const owner = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { laundryShop: true },
    });

    if (!owner || !owner.laundryShop) {
      return NextResponse.json({ error: "Owner or shop not found" }, { status: 404 });
    }

    // fetch only bookings from this shop
    const bookings = await prisma.booking.findMany({
      where: { shopId: owner.laundryShop.id },
      include: {
        customer: true,
        bookingServices: {
          include: { service: true },
        },
      },
      orderBy: { createdAt: "desc" },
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
      paymentStatus: b.paymentStatus,
      paymentDate: b.paymentDate,
    }));

    return NextResponse.json({ data });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { error: "Failed to fetch reports" },
      { status: 500 }
    );
  }
}
