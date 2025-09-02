"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import Loader from "@/components/Loader";

// Types
type BookingStatus =
  | "PENDING"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "READY_FOR_PICKUP"
  | "COMPLETED"
  | "CANCELLED";

const statusColors: Record<BookingStatus, string> = {
  PENDING: "bg-yellow-600",
  ACCEPTED: "bg-blue-600",
  IN_PROGRESS: "bg-purple-600",
  READY_FOR_PICKUP: "bg-orange-600",
  COMPLETED: "bg-green-600",
  CANCELLED: "bg-red-600",
};

type Service = {
  name: string;
  quantity: number;
  price: number;
};

type Booking = {
  id: string;
  customer: string;
  services: Service[];
  total: number;
  instructions: string;
  status: BookingStatus;
  createdAt: string;
};

export default function BookingsTable() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true); // <-- added loading state

  // Fetch bookings from API
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/bookings");
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Failed to fetch bookings");

        const mapped: Booking[] = data.map((b: any) => ({
          id: b.id,
          customer: `${b.customer.firstName} ${b.customer.lastName}`,
          services: b.bookingServices.map((bs: any) => ({
            name: bs.service.name,
            quantity: bs.quantity,
            price: bs.price,
          })),
          total: b.total,
          instructions: b.instructions || "",
          status: b.status,
          createdAt: new Date(b.createdAt).toLocaleString(),
        }));

        setBookings(mapped);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      } finally {
        setLoading(false); // <-- stop loading
      }
    };

    fetchBookings();
  }, []);

  // Update status
  const updateStatus = async (id: string, newStatus: Booking["status"]) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: id, status: newStatus }),
      });

      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Failed to update booking");

      setBookings((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, status: updated.status } : b
        )
      );
    } catch (err) {
      console.error("Failed to update booking:", err);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Bookings</h2>

      {loading ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <p className="text-gray-500 text-center">No bookings found</p>
      ) : (
        <div className="grid gap-4">
          {bookings.map((b) => (
            <Card
              key={b.id}
              className="p-4 shadow-md flex justify-between items-center"
            >
              <div>
                <p className="font-semibold">{b.customer}</p>
                <p className="text-sm text-gray-500 italic mb-2">
                  {b.instructions}
                </p>
                <p className="text-sm">Total: ₱{b.total}</p>
                <Badge className={`${statusColors[b.status]} text-white mt-2`}>
                  {b.status}
                </Badge>
              </div>

              <div className="flex flex-col gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Change Status
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {Object.keys(statusColors).map((s) => (
                      <DropdownMenuItem
                        key={s}
                        onClick={() =>
                          updateStatus(b.id, s as Booking["status"])
                        }
                      >
                        {s}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  size="sm"
                  onClick={() => setSelectedBooking(b)}
                  className="bg-pink-500 hover:bg-pink-600 text-white"
                >
                  View
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={!!selectedBooking}
        onOpenChange={() => setSelectedBooking(null)}
      >
        <DialogContent className="max-w-lg">
          {selectedBooking && (
            <>
              <DialogHeader>
                <DialogTitle>Booking Details</DialogTitle>
                <DialogDescription>
                  Full details of this booking.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <p>
                  <span className="font-semibold">Customer:</span>{" "}
                  {selectedBooking.customer}
                </p>

                <p className="flex items-center gap-2">
                  <span className="font-semibold">Status:</span>
                  <Badge
                    className={`${statusColors[selectedBooking.status]} text-white`}
                  >
                    {selectedBooking.status}
                  </Badge>
                </p>

                <p>
                  <span className="font-semibold">Date:</span>{" "}
                  {selectedBooking.createdAt}
                </p>

                <p>
                  <span className="font-semibold">Instructions:</span>{" "}
                  {selectedBooking.instructions || "None"}
                </p>

                <div>
                  <p className="font-semibold mb-2">Services:</p>
                  {selectedBooking.services.length > 0 ? (
                    <ul className="list-disc pl-6 space-y-1">
                      {selectedBooking?.services.map((s, i) => (
                        <li key={i}>
                          {s.name} — {s.quantity} x ₱{s.price}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-500">No services listed</p>
                  )}
                </div>

                <p className="font-semibold">
                  Total: ₱{selectedBooking.total}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
