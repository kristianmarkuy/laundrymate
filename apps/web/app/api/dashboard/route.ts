import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { startOfMonth, subMonths } from "date-fns";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // find owner
    const owner = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { laundryShop: true },
    });

    if (!owner || !owner.laundryShop) {
      return NextResponse.json({ error: "Owner or shop not found" }, { status: 404 });
    }

    const shopId = owner.laundryShop.id;

    // ----------- Time ranges -------------
    const thisMonthStart = startOfMonth(new Date());
    const lastMonthStart = startOfMonth(subMonths(new Date(), 1));

    // ----------- Total Bookings ----------
    const totalBookings = await prisma.booking.count({ where: { shopId } });
    const bookingsThisMonth = await prisma.booking.count({
      where: { shopId, createdAt: { gte: thisMonthStart } },
    });
    const bookingsLastMonth = await prisma.booking.count({
      where: {
        shopId,
        createdAt: { gte: lastMonthStart, lt: thisMonthStart },
      },
    });
    const bookingsChange =
      bookingsLastMonth > 0
        ? ((bookingsThisMonth - bookingsLastMonth) / bookingsLastMonth) * 100
        : 100;

    // ----------- Total Revenue ----------
    const revenue = await prisma.booking.aggregate({
      _sum: { total: true },
      where: { shopId },
    });
    const revenueThisMonth = await prisma.booking.aggregate({
      _sum: { total: true },
      where: { shopId, createdAt: { gte: thisMonthStart } },
    });
    const revenueLastMonth = await prisma.booking.aggregate({
      _sum: { total: true },
      where: { shopId, createdAt: { gte: lastMonthStart, lt: thisMonthStart } },
    });
    const totalRevenue = revenue._sum.total || 0;
    const revenueChange =
      (revenueLastMonth._sum.total || 0) > 0
        ? (((revenueThisMonth._sum.total || 0) -
            (revenueLastMonth._sum.total || 0)) /
            (revenueLastMonth._sum.total || 0)) *
          100
        : 100;

    // ----------- Active Customers ----------
    const activeCustomers = await prisma.booking.findMany({
      where: { shopId },
      select: { customerId: true },
      distinct: ["customerId"],
    });
    const customersThisMonth = await prisma.booking.findMany({
      where: { shopId, createdAt: { gte: thisMonthStart } },
      select: { customerId: true },
      distinct: ["customerId"],
    });

    const customersLastMonth = await prisma.booking.findMany({
      where: {
        shopId,
        createdAt: { gte: lastMonthStart, lt: thisMonthStart },
      },
      select: { customerId: true },
      distinct: ["customerId"],
    });

    const customersChange =
      customersLastMonth.length > 0
        ? ((customersThisMonth.length - customersLastMonth.length) /
            customersLastMonth.length) *
          100
        : 100;

    // ----------- Services Offered ----------
    const servicesOffered = await prisma.service.count({
      where: { shopId },
    });

    // ----------- Recent Bookings ----------
    const recentBookings = await prisma.booking.findMany({
      where: { shopId },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        bookingNumber: true,
        total: true,
        status: true,
      },
    });

    // ----------- Revenue Trend (last 6 months) ----------
    const now = new Date();
    const sixMonthsAgo = subMonths(now, 5);
    const monthlyRevenue = await prisma.$queryRaw<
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
    `;

    // Format trend into [{month: "Sep", revenue: 2000}, ...]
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
    return NextResponse.json(
      { error: "Failed to fetch dashboard" },
      { status: 500 }
    );
  }
}
