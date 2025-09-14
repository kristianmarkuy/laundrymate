import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { generateBookingNumber } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { shopId, services, instructions, total } = body;

    const userInfo = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!userInfo) {
      return NextResponse.json({ error: "User Not Found" }, { status: 404 });
    }

    const bookingNumber = await generateBookingNumber();

    const booking = await prisma.booking.create({
      data: {
        bookingNumber,
        shopId,
        customerId: userInfo.id,
        instructions,
        total,
        status: "PENDING",
        bookingServices: {
          create: services.map((s: any) => ({
            serviceId: s.id,
            quantity: s.quantity,
            price: s.price,
          })),
        },
      },
      include: {
        bookingServices: true,
      },
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // find owner
    const owner = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    // get shops owned by this user
    const shops = await prisma.laundryShop.findMany({
      where: { ownerId: owner.id },
      select: { id: true },
    });

    const shopIds = shops.map((s) => s.id);

    const bookings = await prisma.booking.findMany({
      where: { shopId: { in: shopIds } },
      include: {
        customer: { select: { id: true, firstName: true, lastName: true, email: true } },
        bookingServices: {
          include: {
            service: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Get bookings error:", error);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

// PATCH update booking status, services, and/or payment
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { bookingId, status, paymentStatus, services, total } = body;

    if (!bookingId) {
      return NextResponse.json(
        { error: "Missing bookingId" },
        { status: 400 }
      );
    }

    // Get owner
    const owner = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    // Ensure booking belongs to one of the owner's shops
    const shop = await prisma.laundryShop.findFirst({
      where: {
        ownerId: owner.id,
        Booking: { some: { id: bookingId } },
      },
    });
    if (!shop) {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    // Build update data
    const updateData: any = {};

    if (status) updateData.status = status;

    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
      updateData.paymentDate = paymentStatus === "PAID" ? new Date() : null;
    }

    if (typeof total === "number") {
      updateData.total = total; // update booking total
    }

    // If services are provided, update actual quantities
    if (Array.isArray(services) && services.length > 0) {
      // Update each bookingService actualQuantity
      for (const s of services) {
        await prisma.bookingService.updateMany({
          where: {
            bookingId,
            serviceId: s.serviceId,
          },
          data: {
            actualQuantity: s.actualQuantity,
          },
        });
      }
    }

    // Update booking itself
    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
      include: {
        bookingServices: { include: { service: true } },
        customer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error("Update booking error:", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}


