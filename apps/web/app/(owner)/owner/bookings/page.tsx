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
import { Input } from "@/components/ui/input";
import { Booking, mapBooking, Service, statusColors } from "@/lib/utils";

export default function BookingsTable() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadPayment, setLoadPayment] = useState(false);
  const [qtyLoading, setQtyLoading] = useState(false);
  const [statusLoad, setStatusLoad] = useState(false);
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    if (selectedBooking) {
      setServices(selectedBooking.services.map(s => ({ ...s })));
    }
  }, [selectedBooking]);

  // Fetch bookings from API
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true)
        const res = await fetch("/api/bookings")
        const data = await res.json()

        if (!res.ok) throw new Error(data.error || "Failed to fetch bookings")

        const mapped: Booking[] = data.map(mapBooking)
        setBookings(mapped)
      } catch (err) {
        console.error("Error fetching bookings:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchBookings()
  }, [])

  // Update status
  const updateStatus = async (id: string, newStatus: Booking["status"]) => {
    setStatusLoad(true)
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: id, status: newStatus }),
      });

      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Failed to update booking");
      setStatusLoad(false)
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, status: updated.status } : b
        )
      );
      setStatusLoad(false)
    } catch (err) {
      console.error("Failed to update booking:", err);
      setStatusLoad(false)
    }
  };

  const updatePaymentStatus = async (id: string, newStatus: Booking["paymentStatus"]) => {
    setLoadPayment(true)
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: id, paymentStatus: newStatus }),
      });

      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error || "Failed to update payment");
      setLoadPayment(false)
      setBookings((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, paymentStatus: updated.paymentStatus } : b
        )
      );
      setLoadPayment(false)
    } catch (err) {
      console.error("Failed to update payment:", err);
      setLoadPayment(false)
    }
  };

const saveServiceQuantities = async () => {
  setQtyLoading(true)
  if (!selectedBooking) return

  // calculate total based on updated services
  const newTotal = services.reduce(
    (sum, s) => sum + s.price * (s.actualQuantity ?? s.quantity),
    0
  )

  try {
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: selectedBooking.id,
        services: services.map((s) => ({
          serviceId: s.id,
          actualQuantity: Number(s.actualQuantity) || 0,
        })),
        total: newTotal, // ✅ send updated total
      }),
    })

    const updated = await res.json()
    if (!res.ok) throw new Error(updated.error || "Failed to update services")

    const mappedUpdated = mapBooking(updated)

    setBookings((prev) =>
      prev.map((b) => (b.id === mappedUpdated.id ? mappedUpdated : b))
    )
    setQtyLoading(false)
    setSelectedBooking(null)
  } catch (err) {
    setQtyLoading(false)
    console.error("Failed to update services:", err)
  }
}


  const handleActualQuantityChange = (index: number, value: string) => {
    setServices((prev) =>
      prev.map((s, i) =>
        i === index
          ? { ...s, actualQuantity: value === "" ? null : Number(value) }
          : s
      )
    )
  }

  return (
    <div className="p-6 bg-gray-50 h-screen">
      <h2 className="text-2xl font-bold mb-6">Bookings</h2>

      {loading ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <p className="text-gray-500 text-center">No bookings found</p>
      ) : (
        <div className="grid gap-4">
          {bookings?.map((b) => (
            <Card
              key={b.id}
              className="py-2 px-6 shadow-md flex justify-between items-start rounded-2xl border border-gray-200"
            >
              {/* Left section - booking details */}
              <div className="flex flex-col gap-1 my-auto">
                <div>
                  <p className="text-base font-bold text-gray-900">{b.bookingNumber}</p>
                  <p className="text-sm text-gray-600">{b.customer?.toUpperCase()}</p>
                </div>

                {b.instructions && (
                  <p className="text-sm text-gray-500 italic">{b.instructions}</p>
                )}

                <div className="flex flex-wrap gap-3 text-sm">
                  <span className="font-medium">
                    Total: <span className="text-gray-800">₱ {b.total}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    Payment:
                    <Badge
                      className={
                        b.paymentStatus === "PAID"
                          ? "bg-green-600 text-white"
                          : b.paymentStatus === "UNPAID"
                          ? "bg-red-600 text-white"
                          : "bg-yellow-600 text-white"
                      }
                    >
                      {b.paymentStatus}
                    </Badge>
                  </span>
                </div>

                <Badge className={`${statusColors[b.status]} text-white px-3 py-1 rounded-full w-fit`}>
                  {b.status}
                </Badge>
              </div>

              {/* Right section - actions */}
              <div className="flex flex-col gap-1 items-end border-l pl-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" disabled={statusLoad} className="w-full bg-blue-500 text-white hover:bg-blue-600 hover:text-white">
                      {statusLoad ? (
                        <span className="flex items-center gap-2">
                          <span className="h-3 w-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                          Updating...
                        </span>
                      ) : (
                        "Change Status"
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {Object.keys(statusColors).map((s) => (
                      <DropdownMenuItem
                        key={s}
                        onClick={() => updateStatus(b.id, s as Booking["status"])}
                      >
                        {s}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" disabled={loadPayment} className="w-full bg-purple-500 text-white hover:bg-purple-600 hover:text-white">
                      {loadPayment ? (
                        <span className="flex items-center gap-2">
                          <span className="h-3 w-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                          Updating...
                        </span>
                      ) : (
                        "Payment Status"
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {["UNPAID", "PAID", "PARTIAL"].map((s) => (
                      <DropdownMenuItem
                        key={s}
                        onClick={() =>
                          updatePaymentStatus(b.id, s as Booking["paymentStatus"])
                        }
                      >
                        {s}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedBooking(b)
                  }}
                  className="bg-pink-500 hover:bg-pink-600 text-white shadow-sm w-full"
                >
                  View Details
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
        <DialogContent className="max-w-xl rounded-2xl shadow-lg">
          {selectedBooking && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">
                  {selectedBooking.bookingNumber}
                </DialogTitle>
                <DialogDescription>
                  Overview of booking information
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Customer + Status + Payment */}
                <div className="grid grid-cols-2 gap-y-3">
                  <p className="font-semibold text-gray-600">Customer:</p>
                  <p className="text-gray-900">{selectedBooking.customer.toUpperCase()}</p>

                  <p className="font-semibold text-gray-600">Status:</p>
                  <Badge
                    className={`${statusColors[selectedBooking.status]} text-white`}
                  >
                    {selectedBooking.status}
                  </Badge>

                  <p className="font-semibold text-gray-600">Payment:</p>
                  <Badge
                    className={
                      selectedBooking.paymentStatus === "PAID"
                        ? "bg-green-600 text-white"
                        : selectedBooking.paymentStatus === "UNPAID"
                        ? "bg-rose-600 text-white"
                        : "bg-yellow-600 text-white"
                    }
                  >
                    {selectedBooking.paymentStatus}
                  </Badge>

                  <p className="font-semibold text-gray-600">Date:</p>
                  <p className="text-gray-900">{selectedBooking.createdAt}</p>
                </div>

                {/* Instructions */}
                <div className="border-t pt-4">
                  <p className="font-semibold text-gray-600 mb-1">Instructions:</p>
                  <p className="text-gray-800 italic">
                    {selectedBooking.instructions || "None"}
                  </p>
                </div>

                {/* Services */}
                <div className="border-t pt-4">
                  <p className="font-semibold text-gray-600 mb-2">Services:</p>
                  {selectedBooking.services.length > 0 ? (
                    <div className="rounded-lg border bg-gray-50 p-3 space-y-2">
                      {services.map((s, i) => (
                        <div key={i} className="flex justify-between items-center text-sm text-gray-800">
                          <span>
                            {s.name} — requested: {s.quantity}x
                          </span>
                          
                          <div className="flex items-center gap-2">
                            <label className="text-gray-500 text-xs">Processed:</label>
                            <Input
                              type="number"
                              min={0}
                              value={s.actualQuantity ?? ""}
                              onChange={(e) => handleActualQuantityChange(i, e.target.value)}
                              className="w-16 px-2 py-1 border rounded text-sm text-gray-900"
                            />

                            <span>₱{s.price}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">No services listed</p>
                  )}
                </div>

                {/* Total */}
                <div className="border-t pt-4">
                  <p className="font-semibold text-lg text-gray-900 flex justify-between">
                    <span>Total:</span>
                    <span className="text-green-600">
                      ₱{services.reduce(
                        (sum, s) => sum + (s.price * (s.actualQuantity ?? s.quantity)),
                        0
                      )}
                    </span>
                  </p>
                </div>
              </div>
              <div className="pt-6 flex justify-end gap-2 border-t">
                <Button
                  variant="outline"
                  onClick={() => setSelectedBooking(null)}
                >
                  Cancel
                </Button>
                <Button
                  className="bg-lime-600 text-white"
                  onClick={saveServiceQuantities}
                  disabled={qtyLoading}
                >
                  {qtyLoading? "Please Wait..." : "Save Changes"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
