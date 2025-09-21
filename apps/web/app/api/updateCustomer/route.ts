export const dynamic = "force-dynamic"; 
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // your prisma instance
import { getServerSession } from "next-auth"; // if using next-auth
import { authOptions } from "../auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { firstName, lastName, address, mobileNumber } = body; // only allow these

    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: {
        firstName,
        lastName,
        address,
        mobileNumber,
      },
      select: {
        firstName: true,
        lastName: true,
        email: true,      // always from DB
        mobileNumber: true,
        address: true,
        createdAt: true,  // always from DB
        updatedAt: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (err: any) {
    console.error("Error updating user:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
