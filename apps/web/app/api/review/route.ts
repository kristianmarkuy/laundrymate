export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";

// ----------------- GET REVIEWS -----------------
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const shopId = searchParams.get("shopId");

  if (!shopId) {
    return NextResponse.json({ error: "Missing shopId" }, { status: 400 });
  }

  try {
    const reviews = await prisma.review.findMany({
      where: { shopId },
      include: {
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

// ----------------- POST REVIEW (with notification) -----------------
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { shopId, rating, comment } = body;

  if (!shopId || !rating) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    // Ensure the user has at least one booking in this shop
    const bookingExists = await prisma.booking.findFirst({
      where: { shopId, customerId: session.user.id },
      include: { shop: { select: { ownerId: true, name: true } } },
    });

    if (!bookingExists) {
      return NextResponse.json(
        { error: "You must have a booking in this shop to leave a review" },
        { status: 403 }
      );
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        shopId,
        customerId: session.user.id,
        rating,
        comment,
      },
      include: {
        customer: { select: { firstName: true, lastName: true } },
      },
    });

    // Update average rating + review count
    const agg = await prisma.review.aggregate({
      where: { shopId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.laundryShop.update({
      where: { id: shopId },
      data: {
        averageRating: agg._avg.rating ?? 0,
        reviewCount: agg._count.rating,
      },
    });

    // Notify shop owner (real-time)
    const message = `New review from ${review.customer.firstName} (${rating}★)`;
    const notification = await prisma.notification.create({
      data: {
        userId: bookingExists.shop.ownerId,
        message,
        type: "review",
      },
    });

    await pusherServer.trigger(
      `user-${bookingExists.shop.ownerId}`,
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
