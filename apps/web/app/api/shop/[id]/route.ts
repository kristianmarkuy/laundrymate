export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET shop details
export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const shop = await prisma.laundryShop.findUnique({
      where: { id: params.id },
      include: { services: true },
    });
    if (!shop) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }
    return NextResponse.json(shop);
  } catch (err) {
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// UPDATE shop details
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const data = await req.json();

    const shopData = {
      name: data.shopName,
      ownerName: data.ownerName,
      address: data.address,
      shopEmail: data.emailAddress,
      shopPhone: data.contactNumber,
      openingHours: data.openingHours,
      latitude: Array.isArray(data.position) ? data.position[0] : null,
      longitude: Array.isArray(data.position) ? data.position[1] : null,
    };

    await prisma.laundryShop.upsert({
      where: { ownerId: params.id },
      update: shopData,
      create: { ownerId: params.id, ...shopData },
    });

    const freshShop = await prisma.laundryShop.findUnique({
      where: { ownerId: params.id },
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
        services: {
          select: {
            id: true,
            name: true,
            category: true,
            price: true,
            unit: true,
          },
        },
      },
    });

    return NextResponse.json(freshShop, { status: 200 });
  } catch (err) {
    console.error("PUT /shop error:", err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

