export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";

// ----------------- GET REVIEWS (by shop) -----------------
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get("shopId");

    if (!shopId) {
      return NextResponse.json({ error: "Missing shopId" }, { status: 400 });
    }

    const reviews = await prisma.review.findMany({
      where: { shopId },
      include: {
        booking: {
          select: { id: true, createdAt: true, status: true },
        },
        customer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(reviews);
  } catch (error: any) {
    console.error("❌ GET /api/review error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews", details: error.message },
      { status: 500 }
    );
  }
}

// ----------------- POST REVIEW (per completed order) -----------------
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { bookingId, rating, comment } = await req.json();

    if (!bookingId || typeof rating !== "number" || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Missing or invalid fields" },
        { status: 400 }
      );
    }

    // Check booking ownership and completion
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        shop: { select: { id: true, ownerId: true, name: true } },
      },
    });

    if (!booking || booking.customerId !== session.user.id) {
      return NextResponse.json(
        { error: "You can only review your own completed orders" },
        { status: 403 }
      );
    }

    if (booking.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "You can only review completed orders" },
        { status: 403 }
      );
    }

    // Prevent duplicate reviews
    const existingReview = await prisma.review.findUnique({
      where: { bookingId },
    });

    if (existingReview) {
      return NextResponse.json(
        { error: "You have already reviewed this order" },
        { status: 409 }
      );
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        bookingId,
        shopId: booking.shop.id,
        customerId: session.user.id,
        rating,
        comment: comment?.trim() || null,
      },
      include: {
        customer: { select: { firstName: true, lastName: true } },
      },
    });

    // Recalculate shop average rating & review count
    const { _avg, _count } = await prisma.review.aggregate({
      where: { shopId: booking.shop.id },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.laundryShop.update({
      where: { id: booking.shop.id },
      data: {
        averageRating: _avg.rating ?? 0,
        reviewCount: _count.rating,
      },
    });

    // Notify shop owner
    const message = `New review from ${review.customer.firstName} (${rating}★) on order #${booking.bookingNumber}`;
    const notification = await prisma.notification.create({
      data: {
        userId: booking.shop.ownerId,
        message,
        type: "review",
      },
    });

    await pusherServer.trigger(
      `user-${booking.shop.ownerId}`,
      "new-notification",
      notification
    );

    return NextResponse.json(review, { status: 201 });
  } catch (error: any) {
    console.error("❌ POST /api/review error:", error);
    return NextResponse.json(
      { error: "Failed to create review", details: error.message },
      { status: 500 }
    );
  }
}
