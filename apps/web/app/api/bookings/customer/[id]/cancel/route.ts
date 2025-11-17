export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const bookingId = params.id;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        customer: true,
        shop: { include: { owner: true } },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.customer.email !== session.user.email) {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    if (["COMPLETED", "CANCELLED"].includes(booking.status)) {
      return NextResponse.json(
        { error: "Booking cannot be cancelled" },
        { status: 400 }
      );
    }

    let updatedBooking: any = null;
    let createdNotification: any = null;

    // -----------------------------
    //   PRISMA TRANSACTION
    // -----------------------------
    await prisma.$transaction(async (tx) => {
      // Reset quantities
      await tx.bookingService.updateMany({
        where: { bookingId },
        data: { actualQuantity: 0 },
      });

      // Update booking cancellation
      updatedBooking = await tx.booking.update({
        where: { id: bookingId },
        data: {
          status: "CANCELLED",
          total: 0,
          paymentStatus: "UNPAID",
          paymentDate: null,
        },
        include: {
          shop: { include: { owner: true } },
        },
      });

      // Create notification for owner
      createdNotification = await tx.notification.create({
        data: {
          userId: updatedBooking.shop.ownerId,
          bookingId: updatedBooking.id,
          message: `Customer ${booking.customer.firstName} cancelled booking #${booking.bookingNumber}`,
          type: "order_cancelled",
        },
      });
    });

    // Delay so customer UI finishes first
    await new Promise((res) => setTimeout(res, 400));

    // Ensure transaction produced the updated booking and notification
    if (!updatedBooking || !createdNotification) {
      console.error("Cancel booking error: missing updatedBooking or createdNotification");
      return NextResponse.json(
        { error: "Failed to cancel booking" },
        { status: 500 }
      );
    }

    // Pusher event AFTER transaction
    await pusherServer.trigger(
      `user-${updatedBooking.shop.ownerId}`,
      "new-notification",
      createdNotification
    );

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error("Cancel booking error:", error);
    return NextResponse.json(
      { error: "Failed to cancel booking" },
      { status: 500 }
    );
  }
}
