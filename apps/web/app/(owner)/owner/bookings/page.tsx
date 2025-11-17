"use client"

import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Booking, mapBooking, Service, statusColors } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import PageHeader from "@/components/PageHeader"

export default function BookingsTable() {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [qtyLoading, setQtyLoading] = useState(false)
  const [services, setServices] = useState<Service[]>([])
  const [ownersNote, setOwnersNote] = useState("")
  const [statusLoad, setStatusLoad] = useState<{ [key: string]: boolean }>({})
  const [paymentLoad, setPaymentLoad] = useState<{ [key: string]: boolean }>({})

  const {
    data: bookings = [],
    isLoading,
    refetch,
  } = useQuery<Booking[], Error>({
    queryKey: ["shopBookings"],
    queryFn: async () => {
      const res = await fetch("/api/bookings")
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to fetch bookings")
      return data.map(mapBooking)
    },
    staleTime: 0,
    refetchInterval: 5000,
    refetchOnMount: "always",
  })

  useEffect(() => {
    if (selectedBooking) {
      setServices(selectedBooking.services.map((s) => ({ ...s })))
      setOwnersNote(selectedBooking.ownersNote || "")
    }
  }, [selectedBooking])

  const updateStatus = async (id: string, newStatus: Booking["status"]) => {
    setStatusLoad((prev) => ({ ...prev, [id]: true }))
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: id, status: newStatus }),
      })

      const updated = await res.json()
      if (!res.ok) throw new Error(updated.error || "Failed to update booking")

      toast({
        title: "Success",
        description: `Booking status updated to ${updated.status}`,
        duration: 2000,
      })

      await refetch()
    } catch (err) {
      toast({
        title: "Error",
        description: "There was an error updating the booking status.",
        variant: "destructive",
      })
      console.error("Failed to update booking:", err)
    } finally {
      setStatusLoad((prev) => ({ ...prev, [id]: false }))
    }
  }

  const updatePaymentStatus = async (
    id: string,
    newStatus: Booking["paymentStatus"]
  ) => {
    setPaymentLoad((prev) => ({ ...prev, [id]: true }))
    try {
      const res = await fetch("/api/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: id, paymentStatus: newStatus }),
      })

      const updated = await res.json()
      if (!res.ok) throw new Error(updated.error || "Failed to update payment")

      toast({
        title: "Success",
        description: `Payment status updated to ${updated.paymentStatus}`,
        duration: 2000,
      })

      await refetch()
    } catch (err) {
      toast({
        title: "Error",
        description: "There was an error updating the payment status.",
        variant: "destructive",
      })
      console.error("Failed to update payment:", err)
    } finally {
      setPaymentLoad((prev) => ({ ...prev, [id]: false }))
    }
  }

  const saveServiceQuantities = async () => {
    setQtyLoading(true)
    if (!selectedBooking) return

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
          total: newTotal,
          ownersNote,
        }),
      })

      const updated = await res.json()
      if (!res.ok) throw new Error(updated.error || "Failed to update services")

      toast({
        title: "Success",
        description: `Booking details updated.`,
        duration: 2000,
      })

      await refetch()
      setSelectedBooking(null)
    } catch (err) {
      toast({
        title: "Error",
        description: "There was an error updating booking.",
        variant: "destructive",
      })
      console.error("Failed to update services:", err)
    } finally {
      setQtyLoading(false)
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
    <div className="bg-gray-50 h-screen">
      <PageHeader headerLabel="Bookings" subHeaderLabel="Manage your bookings" />

      {isLoading ? (
        <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card
              key={i}
              className="py-3 px-5 shadow-md flex flex-col justify-between rounded-xl border border-gray-200"
            >
              <div className="flex justify-between items-center mb-3">
                <Skeleton className="h-5 w-24 rounded-sm" />
                <Skeleton className="h-5 w-20 rounded-sm" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="flex flex-col gap-2 mt-4">
                <Skeleton className="h-8 w-full rounded-md" />
                <Skeleton className="h-8 w-full rounded-md" />
                <Skeleton className="h-8 w-full rounded-md" />
              </div>
            </Card>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="col-span-full flex items-center justify-center">
          <div className="rounded-2xl bg-white shadow-lg p-6 sm:p-8 text-center w-full max-w-md">
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
              No Bookings Yet
            </h2>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
          {bookings.map((b) => (
            <Card
              key={b.id}
              className="py-3 px-5 shadow-md flex flex-col justify-between rounded-xl border border-gray-200"
            >
              <div className="flex justify-between items-center">
                <Badge
                  className={`${statusColors[b.status]} text-white px-2 py-1 w-28 rounded-sm`}
                >
                  <p className="text-center w-full">{b.status}</p>
                </Badge>
                <Badge className="bg-indigo-400 text-white">
                  {b.paymentStatus}
                </Badge>
              </div>

              <div className="mt-3 space-y-1">
                <p className="text-sm font-bold text-gray-900">{b.bookingNumber}</p>
                <p className="text-sm text-gray-600">{b.customer}</p>
                {b.instructions && (
                  <p className="text-sm text-gray-500 italic">{b.instructions}</p>
                )}
                <p className="text-sm font-medium">
                  Total: <span className="text-gray-800">₱{b.total}</span>
                </p>
              </div>

              <div className="flex flex-col gap-2 mt-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={
                        statusLoad[b.id] ||
                        b.status === "COMPLETED" ||
                        b.status === "CANCELLED"
                      }
                      className="bg-amber-400 text-white hover:bg-amber-600 hover:text-white"
                    >
                      {statusLoad[b.id] ? "Updating..." : "Change Status"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {[
                      "PENDING",
                      "ACCEPTED",
                      "PROCESSING",
                      "READY FOR PICKUP",
                      "COMPLETED",
                      "CANCELLED",
                    ].map((s) => (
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
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={paymentLoad[b.id]  ||
                        b.status === "COMPLETED" ||
                        b.status === "CANCELLED"
                      }
                      className="bg-indigo-400 hover:bg-indigo-600 text-white hover:text-white"
                    >
                      {paymentLoad[b.id] ? "Updating..." : "Payment Status"}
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
                  onClick={() => setSelectedBooking(b)}
                  className="bg-gray-500 hover:bg-gray-600 text-white"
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
        <DialogContent className="max-w-xl rounded-xl shadow-lg text-sm">
          {selectedBooking && (
            <>
              <DialogHeader>
                <DialogTitle className="font-bold">
                  {selectedBooking.bookingNumber}
                </DialogTitle>
                <DialogDescription>
                  Overview of booking information
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-y-2">
                  <p className="font-semibold text-gray-600">Customer:</p>
                  <p className="text-gray-900">
                    {selectedBooking.customer.toUpperCase()}
                  </p>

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

                <div className="border-t pt-2">
                  <p className="font-semibold text-gray-600 mb-1">Instructions:</p>
                  <p className="text-gray-800 italic">
                    {selectedBooking.instructions || "None"}
                  </p>
                </div>

                <div className="border-t pt-2">
                  <p className="font-semibold text-gray-600 mb-2">Services:</p>
                  {selectedBooking.services.length > 0 ? (
                    <div className="rounded-lg border bg-gray-50 p-3 space-y-2">
                      {services.map((s, i) => (
                        <div
                          key={i}
                          className="flex justify-between items-center text-sm text-gray-800"
                        >
                          <span>
                            {s.name} — Booked: {s.quantity}x
                          </span>

                          <div className="flex items-center gap-2">
                            <label className="text-gray-500 text-xs">Actual:</label>
                            <Input
                              type="number"
                              disabled={selectedBooking.status === "COMPLETED" ||
                                selectedBooking.status === "CANCELLED"}
                              min={0}
                              value={s.actualQuantity ?? ""}
                              onChange={(e) =>
                                handleActualQuantityChange(i, e.target.value)
                              }
                              className="w-16 px-2 py-1 border rounded text-sm text-gray-900"
                            />

                            <span>₱{s.price}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">
                      No services listed
                    </p>
                  )}
                </div>

                <div className="border-t pt-4">
                  <p className="font-semibold text-lg text-gray-900 flex justify-between">
                    <span>Total:</span>
                    <span className="text-green-600">
                      ₱
                      {services.reduce(
                        (sum, s) =>
                          sum + s.price * (s.actualQuantity ?? s.quantity),
                        0
                      )}
                    </span>
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <label
                  htmlFor="ownersNote"
                  className="font-semibold text-gray-600 mb-1 block"
                >
                  Owner’s Note:
                </label>
                <textarea
                  id="ownersNote"
                  disabled={selectedBooking.status === "COMPLETED" ||
                    selectedBooking.status === "CANCELLED"}
                  value={ownersNote}
                  onChange={(e) => setOwnersNote(e.target.value)}
                  placeholder="Add a note for this booking..."
                  className="w-full rounded-lg border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  rows={3}
                />
              </div>

              <div className="pt-6 flex justify-end gap-2 border-t">
                <Button variant="outline" onClick={() => setSelectedBooking(null)}>
                  Close
                </Button>
                <Button
                  className="bg-purple-600 hover:bg-purple-800 hover:text-white text-white"
                  onClick={saveServiceQuantities}
                  disabled={qtyLoading || selectedBooking.status === "COMPLETED" ||
                    selectedBooking.status === "CANCELLED"}
                >
                  {qtyLoading ? "Please Wait..." : "Save Changes"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
