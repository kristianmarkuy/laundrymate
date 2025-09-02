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

    // Check if shop exists
    let shop = await prisma.laundryShop.findUnique({
      where: { ownerId: params.id },
    });

    if (shop) {
      // Update existing shop
      shop = await prisma.laundryShop.update({
        where: { ownerId: params.id },
        data: {
          name: data.shopName,
          ownerName: data.ownerName,
          address: data.address,
          shopEmail: data.emailAddress,
          shopPhone: data.contactNumber,
          openingHours: data.openingHours,
          latitude: data.position?.[0] ?? null,
          longitude: data.position?.[1] ?? null,
        },
      });
    } else {
      // Create new shop if it doesn't exist
      shop = await prisma.laundryShop.create({
        data: {
          ownerId: params.id,
          name: data.shopName,
          ownerName: data.ownerName,
          address: data.address,
          shopEmail: data.emailAddress,
          shopPhone: data.contactNumber,
          openingHours: data.openingHours,
          latitude: data.position?.[0] ?? null,
          longitude: data.position?.[1] ?? null,
        },
      });
    }

    return NextResponse.json(shop);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

