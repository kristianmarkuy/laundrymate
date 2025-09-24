export const dynamic = "force-dynamic";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { startOfMonth, subMonths } from "date-fns";

function calcChange(current: number, previous: number) {
  if (previous > 0) return ((current - previous) / previous) * 100;
  return current > 0 ? 100 : 0;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get shopId only
    const owner = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { laundryShop: { select: { id: true } } },
    });
    if (!owner?.laundryShop) {
      return NextResponse.json({ error: "Owner or shop not found" }, { status: 404 });
    }

    const shopId = owner.laundryShop.id;
    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const sixMonthsAgo = subMonths(now, 5);

    // Run queries in parallel
    const [
      totalBookings,
      bookingsThisMonth,
      bookingsLastMonth,
      revenueTotal,
      revenueThisMonth,
      revenueLastMonth,
      servicesOffered,
      recentBookings,
      monthlyRevenue,
      activeCustomers,
      customersThisMonth,
      customersLastMonth,
    ] = await Promise.all([
      prisma.booking.count({ where: { shopId } }),

      prisma.booking.count({
        where: { shopId, createdAt: { gte: thisMonthStart } },
      }),
      prisma.booking.count({
        where: { shopId, createdAt: { gte: lastMonthStart, lt: thisMonthStart } },
      }),

      prisma.booking.aggregate({ _sum: { total: true }, where: { shopId } }),
      prisma.booking.aggregate({
        _sum: { total: true },
        where: { shopId, createdAt: { gte: thisMonthStart } },
      }),
      prisma.booking.aggregate({
        _sum: { total: true },
        where: { shopId, createdAt: { gte: lastMonthStart, lt: thisMonthStart } },
      }),

      prisma.service.count({ where: { shopId } }),

      prisma.booking.findMany({
        where: { shopId },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { bookingNumber: true, total: true, status: true },
      }),

      prisma.$queryRaw<
        { month: number; year: number; revenue: number }[]
      >`
        SELECT 
          EXTRACT(MONTH FROM "createdAt") as month,
          EXTRACT(YEAR FROM "createdAt") as year,
          SUM("total") as revenue
        FROM "Booking"
        WHERE "shopId" = ${shopId} AND "createdAt" >= ${sixMonthsAgo}
        GROUP BY year, month
        ORDER BY year, month;
      `,

      // Distinct customers
      prisma.booking.findMany({
        where: { shopId },
        distinct: ["customerId"],
        select: { customerId: true },
      }),
      prisma.booking.findMany({
        where: { shopId, createdAt: { gte: thisMonthStart } },
        distinct: ["customerId"],
        select: { customerId: true },
      }),
      prisma.booking.findMany({
        where: { shopId, createdAt: { gte: lastMonthStart, lt: thisMonthStart } },
        distinct: ["customerId"],
        select: { customerId: true },
      }),
    ]);

    // Compute changes
    const bookingsChange = calcChange(bookingsThisMonth, bookingsLastMonth);
    const revenueChange = calcChange(revenueThisMonth._sum.total || 0, revenueLastMonth._sum.total || 0);
    const customersChange = calcChange(customersThisMonth.length, customersLastMonth.length);

    const totalRevenue = revenueTotal._sum.total || 0;

    const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const revenueTrend = monthlyRevenue.map((m) => ({
      month: `${monthNames[m.month - 1]} ${m.year}`,
      revenue: Number(m.revenue),
    }));

    return NextResponse.json({
      totalBookings,
      bookingsChange: Number(bookingsChange.toFixed(1)),
      totalRevenue,
      revenueChange: Number(revenueChange.toFixed(1)),
      activeCustomers: activeCustomers.length,
      customersChange: Number(customersChange.toFixed(1)),
      servicesOffered,
      recentBookings: recentBookings.map((b) => ({
        id: b.bookingNumber,
        amount: b.total,
        status: b.status.toLowerCase(),
      })),
      revenueTrend,
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json({ error: "Failed to fetch dashboard" }, { status: 500 });
  }
}
