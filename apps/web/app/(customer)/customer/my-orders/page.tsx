"use client";

import { useState, useEffect } from "react";
import { Calendar, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import Loader from "@/components/Loader";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";

type BookingService = {
  service: { name: string };
  quantity: number;
  actualQuantity: number;
  price: number;
};

type Booking = {
  id: string;
  shop: { name: string };
  status: string;
  createdAt: string;
  bookingServices: BookingService[];
  total: number;
  bookingNumber: string
};

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-700",
  ACCEPTED: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-purple-100 text-purple-700",
  "READY FOR PICKUP": "bg-orange-100 text-orange-700",
  COMPLETED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("active");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await fetch("/api/bookings/customer");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch");

        setBookings(data);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  const filterBookings = (tab: string) => {
    if (tab === "active") {
      return bookings.filter(
        (b) =>
          b.status !== "COMPLETED" &&
          b.status !== "CANCELLED"
      );
    }
    if (tab === "completed") {
      return bookings.filter((b) => b.status === "COMPLETED");
    }
    return bookings;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="flex-1 md:ml-0">
          <PageHeader headerLabel="My Orders" subHeaderLabel="Track and manage your laundry orders" />
        <div className="p-4 md:p-8">
          {/* Header */}
          {/* <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              My Orders
            </h1>
            <p className="text-gray-600">
              Track and manage your laundry orders
            </p>
          </div> */}

          {/* Tabs */}
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="mb-6"
          >
            <TabsList className="grid w-full md:w-auto grid-cols-3 xs:grid-cols-none">
              <TabsTrigger value="active" className="px-6">
                Active
              </TabsTrigger>
              <TabsTrigger value="completed" className="px-6">
                Completed
              </TabsTrigger>
              <TabsTrigger value="all" className="px-6">
                All Orders
              </TabsTrigger>
            </TabsList>

            {["active", "completed", "all"].map((tab) => (
              <TabsContent key={tab} value={tab} className="mt-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filterBookings(tab).map((order) => (
                    <Card
                      key={order.id}
                      className="bg-white shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <CardHeader className="pb-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center space-x-2 mb-2">
                              <Package className="w-4 h-4 text-gray-500" />
                              <span className="font-semibold text-gray-900">
                                {order.bookingNumber.toUpperCase()}
                              </span>
                            </div>
                            <Badge
                              className={`${
                                statusColors[order.status] ||
                                "bg-gray-100 text-gray-600"
                              } font-medium text-xs px-2 py-1`}
                            >
                              {order.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm mt-2">
                          {order.shop.name}
                        </p>
                      </CardHeader>

                      <CardContent className="space-y-3">
                        {/* Order Date */}
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Order:{" "}
                            {new Date(order.createdAt).toLocaleString()}
                          </span>
                        </div>

                        {/* Order Items */}
                        <div className="mt-4">
                          <p className="text-sm font-medium text-gray-900 mb-2">
                            Order Items
                          </p>
                          <div className="space-y-1">
                            {order.bookingServices.map((bs, index) => (
                              <div
                                key={index}
                                className="flex justify-between text-sm"
                              >
                                <span className="text-gray-600">
                                  {bs.service.name} x {bs.quantity}
                                  {bs.actualQuantity !== undefined && bs.actualQuantity !== null && (
                                    <> (processed: {bs.actualQuantity})</>
                                  )}
                                </span>
                                <span className="text-gray-900 font-medium">
                                  ₱{((bs.actualQuantity ?? bs.quantity) * bs.price).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>


                        {/* Total */}
                        <div className="pt-3 border-t border-gray-100">
                          <div className="flex justify-between items-center">
                            <Link href={`/customer/my-orders/${order.id}`} passHref>
                                <Button 
                                    variant="outline" 
                                    size="sm"
                                    className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-lg hover:text-white"
                                    >
                                    View Details
                                </Button>
                            </Link>
                            <span className="font-bold text-lg text-gray-900">
                              ₱{order.total}
                            </span>
                          </div>
                        </div>
                      </CardContent>


                    </Card>
                  ))}
                </div>
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader />
                  </div>
                ) : !loading && filterBookings(tab).length === 0 && bookings.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No currently {tab !== "all" ? tab : ""} booking.
                    </h3>
                    <p className="text-gray-600">
                      Your {tab !== "all" ? tab : ""} bookings will appear here.
                    </p>
                  </div>
                ) : null}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}
