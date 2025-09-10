import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const brgys = await prisma.barangay.findMany({
        orderBy: {
            name: 'asc'
        },
        select: {
            id: true,
            name: true,
            latitude: true,
            longitude: true
        }
    });

console.log("Barangays fetched:", brgys.length);

    return NextResponse.json(brgys, {
        headers: {
            "Cache-Control": "public, max-age=3600", // cache for 1h
        },
    });
  } catch (err) {
    console.error("Error fetching barangays:", err);
    return NextResponse.json({ error: "Failed to fetch barangays" }, { status: 500 });
  }
}
