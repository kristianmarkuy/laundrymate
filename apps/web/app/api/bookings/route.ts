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

    const notification = await prisma.notification.create({
      data: {
        userId: booking.shop.ownerId,
        bookingId: booking.id,
        message: `New booking #${booking.bookingNumber} from ${userInfo.firstName}`,
        type: "order",
      },
    });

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

    let updatedBooking: any;
    let notifMessage = "";
    let createdNotification: any;

    // --------------------------------------------
    //           PRISMA TRANSACTION START
    // --------------------------------------------
    await prisma.$transaction(async (tx) => {
      const updateData: any = {};

      // ---------------------------
      // STATUS-BASED LOGIC
      // ---------------------------
      if (status) {
        updateData.status = status;

        if (status === "COMPLETED") {
          updateData.paymentStatus = "PAID";
          updateData.paymentDate = new Date();
        }

        if (status === "CANCELLED") {
          updateData.paymentStatus = "UNPAID";
          updateData.paymentDate = null;
          updateData.total = 0;

          // Reset actual qty
          await tx.bookingService.updateMany({
            where: { bookingId },
            data: { actualQuantity: 0 },
          });
        }
      }

      // ---------------------------
      // DIRECT PAYMENT UPDATE
      // (only when not overridden by status)
      // ---------------------------
      if (paymentStatus && !status) {
        updateData.paymentStatus = paymentStatus;
        updateData.paymentDate = paymentStatus === "PAID" ? new Date() : null;
      }

      // ---------------------------
      // TOTAL
      // ---------------------------
      if (typeof total === "number" && status !== "CANCELLED") {
        updateData.total = total;
      }

      // ---------------------------
      // OWNER NOTE
      // ---------------------------
      if (typeof ownersNote === "string") {
        updateData.ownersNote = ownersNote;
      }

      // ---------------------------
      // SERVICE QTY UPDATE
      // (skip when cancelled)
      // ---------------------------
      if (Array.isArray(services) && services.length > 0 && status !== "CANCELLED") {
        for (const s of services) {
          await tx.bookingService.updateMany({
            where: { bookingId, serviceId: s.serviceId },
            data: { actualQuantity: s.actualQuantity },
          });
        }
      }

      // ---------------------------
      // UPDATE BOOKING
      // ---------------------------
      updatedBooking = await tx.booking.update({
        where: { id: bookingId },
        data: updateData,
        include: {
          bookingServices: { include: { service: true } },
          customer: true,
        },
      });

      // ---------------------------
      // CREATE NOTIFICATION
      // ---------------------------
      if (status) {
        notifMessage = `Your booking #${updatedBooking.bookingNumber} is now ${status}`;

        if (status === "CANCELLED") {
          notifMessage += " and all charges have been reset.";
        }
      } else if (paymentStatus) {
        notifMessage = `Payment status updated to ${paymentStatus}`;
      } else if (typeof ownersNote === "string") {
        notifMessage = `A new note was added to your booking #${updatedBooking.bookingNumber}.`;
      } else if (services?.length > 0) {
        notifMessage = `Your booking service quantities were updated.`;
      }

      if (notifMessage) {
        createdNotification = await tx.notification.create({
          data: {
            userId: updatedBooking.customerId,
            bookingId: updatedBooking.id,
            message: notifMessage,
            type: status ? "status_update" : "quantity_update",
          },
        });
      }
    });
    // --------------------------------------------
    //           END TRANSACTION
    // --------------------------------------------

    // PUSHER AFTER TRANSACTION (never inside)
    if (createdNotification && updatedBooking) {
      await pusherServer.trigger(
        `user-${updatedBooking.customerId}`,
        "new-notification",
        createdNotification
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
