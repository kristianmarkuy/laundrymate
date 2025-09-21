export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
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

    // find the shop owned by this owner
    const shop = await prisma.laundryShop.findUnique({
      where: { ownerId: owner.id },
      select: { id: true },
    });

    if (!shop) {
      return NextResponse.json([], { status: 200 });
    }

    // find distinct customers who booked in this shop
    const customers = await prisma.user.findMany({
      where: {
        Booking: {
          some: {
            shopId: shop.id,
          },
        },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        mobileNumber: true,
        createdAt: true,
        Booking: {
          where: { shopId: shop.id },
          select: {
            id: true,
            bookingNumber: true,
            createdAt: true,
            status: true,
            total: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json(customers);
  } catch (error) {
    console.error("Get customers error:", error);
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 }
    );
  }
}
