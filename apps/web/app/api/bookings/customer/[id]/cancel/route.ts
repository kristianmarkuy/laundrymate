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

    // Fetch booking and validate ownership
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

    // Check if booking is cancellable
    if (["COMPLETED", "CANCELLED"].includes(booking.status)) {
      return NextResponse.json(
        { error: "Booking cannot be cancelled" },
        { status: 400 }
      );
    }

    // Update status
    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "CANCELLED" },
      include: {
        shop: { include: { owner: true } },
      },
    });

    // Create notification for shop owner
    const notification = await prisma.notification.create({
      data: {
        userId: updated.shop.ownerId,
        bookingId: updated.id,
        message: `Customer ${booking.customer.firstName} cancelled booking #${booking.bookingNumber}`,
        type: "order_cancelled",
      },
    });

    // Trigger Pusher event to notify owner in real-time
    await pusherServer.trigger(
      `user-${updated.shop.ownerId}`,
      "new-notification",
      notification
    );

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Cancel booking error:", error);
    return NextResponse.json(
      { error: "Failed to cancel booking" },
      { status: 500 }
    );
  }
}
