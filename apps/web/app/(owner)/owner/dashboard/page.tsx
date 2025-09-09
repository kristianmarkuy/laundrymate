"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PhilippinePeso, ShoppingBag, Users, ClipboardList } from "lucide-react";
import Link from "next/link";

export default function ShopOwnerDashboard() {
  return (
    <div className="p-6 space-y-6">
      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Shop Dashboard</h1>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-400 text-white shadow-lg rounded-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
            <ClipboardList className="h-5 w-5 text-muted-foreground text-white" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">120</p>
            <p className="text-xs text-muted-foreground text-white">+12% from last month</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-400 text-white shadow-lg rounded-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-white">Revenue</CardTitle>
            <PhilippinePeso className="h-5 w-5 text-muted-foreground text-white" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">₱25,000</p>
            <p className="text-xs text-muted-foreground text-white">+8% from last month</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-pink-500 to-rose-400 text-white shadow-lg rounded-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-white">Active Customers</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground text-white" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">56</p>
            <p className="text-xs text-muted-foreground text-white">+5 new this week</p>
          </CardContent>
        </Card>

        <Card  className="bg-gradient-to-br from-green-500 to-emerald-400 text-white shadow-lg rounded-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-white">Services Offered</CardTitle>
            <ShoppingBag className="h-5 w-5 text-muted-foreground text-white" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-white">8</p>
            <p className="text-xs text-muted-foreground text-white">Manage or update</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span>Booking #1012</span>
              <span className="text-sm text-muted-foreground">₱500 • Pending</span>
            </div>
            <div className="flex justify-between">
              <span>Booking #1011</span>
              <span className="text-sm text-muted-foreground">₱800 • Completed</span>
            </div>
            <div className="flex justify-between">
              <span>Booking #1010</span>
              <span className="text-sm text-muted-foreground">₱300 • In Progress</span>
            </div>
            <Link href={`/owner/bookings`} passHref className="flex-1">
              <Button variant="outline" className="w-full mt-3">View All</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
