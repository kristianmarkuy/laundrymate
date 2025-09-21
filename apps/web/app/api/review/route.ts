export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET: Fetch all reviews for a shop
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

// POST: Create a review (only if user has a booking in that shop)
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
    // Ensure user has at least one booking in this shop
    const bookingExists = await prisma.booking.findFirst({
      where: {
        shopId,
        customerId: session.user.id,
      },
    });

    if (!bookingExists) {
      return NextResponse.json(
        { error: "You must have a booking in this shop to leave a review" },
        { status: 403 }
      );
    }

    // Create the review
    const review = await prisma.review.create({
      data: {
        shopId,
        customerId: session.user.id,
        rating,
        comment,
      },
    });

    // Update shop rating + reviewCount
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

    return NextResponse.json(review, { status: 201 });
  } catch (error: any) {
    console.error("❌ POST /api/review error:", error);
    return NextResponse.json(
      { error: "Failed to create review", details: error.message },
      { status: 500 }
    );
  }
}
