"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PhilippinePeso, ShoppingBag, Users, ClipboardList } from "lucide-react";
import Link from "next/link";
import {
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import Loader from "@/components/Loader";
import PageHeader from "@/components/PageHeader";

type DashboardStats = {
  totalBookings: number;
  bookingsChange: number;
  totalRevenue: number;
  revenueChange: number;
  activeCustomers: number;
  customersChange: number;
  servicesOffered: number;
  recentBookings: {
    id: string;
    amount: number;
    status: string;
  }[];
  revenueTrend: { month: string; revenue: number }[];
  latestReview: {
    id: string;
    rating: number;
    comment: string | null;
    createdAt: string;
    customerName: string;
  };
};

export default function ShopOwnerDashboard() {

  const {
  data: stats,
  isLoading,
  isError,
  error,
} = useQuery<DashboardStats | null>({
  queryKey: ["dashboardStats"],
  queryFn: async () => {
    const res = await fetch("/api/dashboard");
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 404) return null; // no shop yet
      throw new Error(data.error || "Failed to fetch dashboard stats");
    }
    return data;
  },
  refetchOnWindowFocus: false,
  retry: false,
});

  return (
    <>
      <PageHeader
        headerLabel="Dashboard"
        subHeaderLabel="Overview of your shop's performance"
      />
      {isLoading ? (
        <div className="bg-gray-50 space-y-6 p-4 animate-pulse">
          {/* Stats Overview Skeleton */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="rounded-lg shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="h-4 w-24 bg-gray-200 rounded" />
                  <div className="h-5 w-5 bg-gray-200 rounded-full" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="h-7 w-16 bg-gray-200 rounded" />
                  <div className="h-3 w-24 bg-gray-200 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Chart Skeleton */}
          <Card className="shadow-lg">
            <CardHeader>
              <div className="h-4 w-40 bg-gray-200 rounded" />
            </CardHeader>
            <CardContent>
              <div className="h-[300px] bg-gray-200 rounded" />
            </CardContent>
          </Card>

          {/* Recent Bookings + Latest Review Skeleton */}
          <div className="grid md:grid-cols-2 gap-6">
            {Array.from({ length: 2 }).map((_, i) => (
              <Card key={i} className="shadow-lg">
                <CardHeader>
                  <div className="h-4 w-32 bg-gray-200 rounded" />
                </CardHeader>
                <CardContent className="space-y-3">
                  {Array.from({ length: 3 }).map((_, j) => (
                    <div key={j} className="flex justify-between items-center">
                      <div className="h-3 w-24 bg-gray-200 rounded" />
                      <div className="h-3 w-16 bg-gray-200 rounded" />
                    </div>
                  ))}
                  <div className="h-9 w-full bg-gray-200 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : isError || !stats ? (
          <div className="col-span-full flex items-center justify-center bg-gray-50 h-[calc(100vh-64px)]">
            <div className="rounded-2xl bg-white shadow-lg p-6 sm:p-8 text-center w-full max-w-md">
              <h2 className="text-xl sm:text-2xl font-semibold mb-3 sm:mb-4 text-gray-800">
                No Data Yet
              </h2>
              <p className="text-gray-600 mb-4 sm:mb-6">
                Please update your shop details in your profile.
              </p>
              <Link href="/owner/profile">
                <Button className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 sm:px-8 py-2 rounded-lg font-medium transition-colors">
                  Go to Profile
                </Button>
              </Link>
            </div>
          </div>
      ) : (
        <div className="bg-gray-50 space-y-6 p-4">
          {/* Stats Overview */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-gradient-to-br from-blue-500 to-blue-400 text-white shadow-lg rounded-lg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Bookings
                </CardTitle>
                <ClipboardList className="h-5 w-5 text-white" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.totalBookings}</p>
                <p className="text-xs">
                  {stats.bookingsChange}% from last month
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-500 to-purple-400 text-white shadow-lg rounded-lg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <PhilippinePeso className="h-5 w-5 text-white" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  ₱{stats.totalRevenue.toLocaleString()}
                </p>
                <p className="text-xs">
                  {stats.revenueChange}% from last month
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-pink-500 to-rose-400 text-white shadow-lg rounded-lg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Customers
                </CardTitle>
                <Users className="h-5 w-5 text-white" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.activeCustomers}</p>
                <p className="text-xs">
                  {stats.customersChange}% new this month
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-500 to-emerald-400 text-white shadow-lg rounded-lg">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Services Offered
                </CardTitle>
                <ShoppingBag className="h-5 w-5 text-white" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{stats.servicesOffered}</p>
                <p className="text-xs">Manage or update</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-sm">
                Revenue Trend (Last 6 Months)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart 
                  data={stats.revenueTrend.slice(-5)} 
                  barCategoryGap="40%" // wider gap between bars
                  barSize={30} // fixed bar width
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>


          {/* Recent Bookings */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-md">Recent Bookings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {stats.recentBookings.slice(0, 3).map((b) => (
                  <div key={b.id} className="flex justify-between">
                    <span>Booking #{b.id}</span>
                    <span className="text-sm text-muted-foreground">
                      ₱{b.amount} • {b.status}
                    </span>
                  </div>
                ))}
                <Link href={`/owner/bookings`} passHref className="flex-1">
                  <Button
                    variant="outline"
                    className="w-full mt-3 bg-purple-600 text-white hover:bg-purple-800 hover:text-white"
                  >
                    View All
                  </Button>
                </Link>
              </CardContent>
            </Card>
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="text-md">Latest Review</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {stats.latestReview ? (
                  <div className="space-y-1">
                    <p className="font-medium">{stats.latestReview.customerName}</p>
                    <div className="flex items-center space-x-1 text-yellow-500">
                      {Array.from({ length: 5 }, (_, i) => (
                        <span key={i}>
                          {i < stats.latestReview.rating ? "★" : "☆"}
                        </span>
                      ))}
                    </div>
                    <p className="text-muted-foreground italic">
                      {stats.latestReview.comment?.trim() || "No comment provided"}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(stats.latestReview.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ) : (
                  <p className="text-muted-foreground">No reviews yet</p>
                )}

                <Link href={`/owner/reviews`} passHref className="flex-1">
                  <Button
                    variant="outline"
                    className="w-full mt-3 bg-blue-600 text-white hover:bg-blue-800 hover:text-white"
                  >
                    View All
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
