import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// fetch services by shopId
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const shopId = searchParams.get("shopId");

    if (!shopId) {
      return NextResponse.json(
        { error: "shopId is required" },
        { status: 400 }
      );
    }

    const services = await prisma.service.findMany({
      where: { shopId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(services);
  } catch (error) {
    console.error("GET /services error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// add new service
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, category, price, unit, shopId } = body;

    if (!name || !category || !price || !unit) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!shopId) {
      return NextResponse.json(
        {
          error: "Please update shop info first in your Profile Page.",
        },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        name,
        category,
        price: Number(price),
        unit,
        shopId,
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error("POST /services error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// update service
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: "Service ID is required" }, { status: 400 });
    }

    const updatedService = await prisma.service.update({
      where: { id },
      data: {
        ...updates,
        price: updates.price ? Number(updates.price) : undefined,
      },
    });

    return NextResponse.json(updatedService);
  } catch (error) {
    console.error("PUT /services error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// delete service
export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: "Service ID is required" }, { status: 400 });
    }

    await prisma.service.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /services error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
