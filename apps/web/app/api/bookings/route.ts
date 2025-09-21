// app/api/bookings/route.ts
export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { generateBookingNumber } from "@/lib/utils";
import { pusherServer } from "@/lib/pusher";

// ----------------- CREATE BOOKING -----------------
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
        shop: { include: { owner: true } },
      },
    });

    // 🔔 Create notification for shop owner
    const notification = await prisma.notification.create({
      data: {
        userId: booking.shop.ownerId,
        bookingId: booking.id,
        message: `New booking #${booking.bookingNumber} from ${userInfo.firstName}`,
        type: "order",
      },
    });

    // 🚀 Trigger realtime event
    await pusherServer.trigger(
      `user-${booking.shop.ownerId}`,
      "new-notification",
      notification
    );

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}

// ----------------- GET BOOKINGS -----------------
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const owner = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    const shops = await prisma.laundryShop.findMany({
      where: { ownerId: owner.id },
      select: { id: true },
    });

    const shopIds = shops.map((s) => s.id);

    const bookings = await prisma.booking.findMany({
      where: { shopId: { in: shopIds } },
      include: {
        customer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        bookingServices: { include: { service: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Get bookings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

// ----------------- UPDATE BOOKING -----------------
export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { bookingId, status, paymentStatus, services, total, ownersNote } = body;

    if (!bookingId) {
      return NextResponse.json({ error: "Missing bookingId" }, { status: 400 });
    }

    const owner = await prisma.user.findUnique({
      where: { email: session.user.email },
    });
    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    const shop = await prisma.laundryShop.findFirst({
      where: {
        ownerId: owner.id,
        Booking: { some: { id: bookingId } },
      },
    });
    if (!shop) {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    const updateData: any = {};
    let notifMessage = "";

    if (status) {
      updateData.status = status;
    }

    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
      updateData.paymentDate = paymentStatus === "PAID" ? new Date() : null;
    }

    if (typeof total === "number") {
      updateData.total = total;
    }

    if (typeof ownersNote === "string") {
      updateData.ownersNote = ownersNote; // 👈 save the note
    }

    if (Array.isArray(services) && services.length > 0) {
      for (const s of services) {
        await prisma.bookingService.updateMany({
          where: { bookingId, serviceId: s.serviceId },
          data: { actualQuantity: s.actualQuantity },
        });
      }
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
      include: {
        bookingServices: { include: { service: true } },
        customer: true,
      },
    });

    if (status) {
      notifMessage = `Your booking #${updatedBooking.bookingNumber} status updated to ${status}`;
    } else if (paymentStatus) {
      notifMessage = `Your booking #${updatedBooking.bookingNumber} payment status updated to ${paymentStatus}`;
    } else if (typeof ownersNote === "string") {
      notifMessage = `Your booking #${updatedBooking.bookingNumber} has a new note: "${ownersNote}"`; ;
    } else if (Array.isArray(services) && services.length > 0) {
      notifMessage = `Your booking #${updatedBooking.bookingNumber} service quantities were updated.`;
    }

    // 🔔 Notify customer
    if (notifMessage) {
      const notification = await prisma.notification.create({
        data: {
          userId: updatedBooking.customerId,
          bookingId: updatedBooking.id,
          message: notifMessage,
          type: status ? "status_update" : "quantity_update",
        },
      });

      // 🚀 Trigger realtime event for customer
      await pusherServer.trigger(
        `user-${updatedBooking.customerId}`,
        "new-notification",
        notification
      );
    }

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error("Update booking error:", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}
