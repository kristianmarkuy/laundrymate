import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Service = {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
};

type Owner = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber?: string | null;
};

type Shop = {
  id: string;
  name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  openingHours: string | null;
  services: Service[];
  owner: Owner;
  createdAt: string;
  updatedAt: string;
};

export async function GET() {
  try {
    const shops = await prisma.laundryShop.findMany({
      where: {
        NOT: [
          { name: "" },
          { address: "" },
          { shopEmail: "" },
          { shopPhone: "" },
        ],
      },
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

    // Serialize Dates to ISO strings
    const safeShops: Shop[] = shops.map(shop => ({
      id: shop.id,
      name: shop.name,
      address: shop.address,
      latitude: shop.latitude,
      longitude: shop.longitude,
      openingHours: shop.openingHours,
      services: shop.services,
      owner: shop.owner,
      createdAt: shop.createdAt.toISOString(),
      updatedAt: shop.updatedAt.toISOString(),
    }));

    return NextResponse.json(safeShops);
  } catch (err) {
    console.error("Error fetching laundry shops:", err);
    return NextResponse.json({ error: "Failed to fetch shops" }, { status: 500 });
  }
}
