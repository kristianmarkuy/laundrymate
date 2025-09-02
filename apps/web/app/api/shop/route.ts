import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const shops = await prisma.laundryShop.findMany({
      include: {
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            mobileNumber: true,
          },
        },
        services: true,
      },
    });

    return NextResponse.json(shops);
  } catch (err) {
    console.error("Error fetching laundry shops:", err);
    return NextResponse.json({ error: "Failed to fetch shops" }, { status: 500 });
  }
}
