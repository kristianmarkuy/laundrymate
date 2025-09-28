export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const revalidate = 0;

type LaundryShopWithRelations = Prisma.LaundryShopGetPayload<{
  include: {
    owner: {
      select: {
        id: true;
        firstName: true;
        lastName: true;
        email: true;
        mobileNumber: true;
      };
    };
    services: {
      select: {
        id: true;
        name: true;
        category: true;
        price: true;
        unit: true;
      };
    };
  };
}>;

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

    const safeShops = shops.map((shop) => ({
      ...shop,
      createdAt: shop.createdAt.toISOString(),
      updatedAt: shop.updatedAt.toISOString(),
    })) satisfies Array<
      Omit<LaundryShopWithRelations, "createdAt" | "updatedAt"> & {
        createdAt: string;
        updatedAt: string;
      }
    >;

    return NextResponse.json(
      { data: safeShops },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (err) {
    console.error("Error fetching laundry shops:", err);
    return NextResponse.json(
      { error: "Failed to fetch shops" },
      { status: 500 }
    );
  }
}
