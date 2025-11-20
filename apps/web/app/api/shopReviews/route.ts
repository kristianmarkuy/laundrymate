export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // fetch only the owner's id to avoid loading any nullable fields on the User model
    const owner = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!owner) {
      return NextResponse.json({ error: "Owner not found" }, { status: 404 });
    }

    const shop = await prisma.laundryShop.findFirst({
      where: { ownerId: owner.id },
      select: {
        id: true,
        name: true,
        ownerName: true,
        address: true,
        shopEmail: true,
        shopPhone: true,
        averageRating: true,
        reviewCount: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }

    // fetch reviews separately to avoid join-related null conversion issues
    const reviews = await prisma.review.findMany({
      where: { shopId: shop.id },
      include: {
        customer: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      laundryShop: {
        ...shop,
        Review: reviews,
      },
    });

  } catch (error) {
    console.error("Error fetching shop reviews:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}
