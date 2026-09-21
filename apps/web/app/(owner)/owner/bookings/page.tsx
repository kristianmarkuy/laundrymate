"use client"

import { useState, useEffect, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  Calendar,
  ChevronDown,
  ClipboardList,
  CreditCard,
  Package,
  RefreshCw,
  Search,
  User,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Skeleton } from "@/components/ui/skeleton"
import { Booking, mapBooking, Service, cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import BookingDetailDialog from "@/components/bookings/BookingDetailDialog"
import BookingStatusBadge from "@/components/BookingStatusBadge"
import PageHeader from "@/components/PageHeader"

const STATUS_OPTIONS: Booking["status"][] = [
  "PENDING",
  "ACCEPTED",
  "PROCESSING",
  "READY FOR PICKUP",
  "COMPLETED",
  "CANCELLED",
]

const PAYMENT_OPTIONS: Booking["paymentStatus"][] = ["UNPAID", "PAID", "PARTIAL"]

const paymentBadgeColors: Record<Booking["paymentStatus"], string> = {
  PAID: "bg-green-100 text-green-700",
  UNPAID: "bg-red-100 text-red-700",
  PARTIAL: "bg-amber-100 text-amber-700",
}

function isActiveBooking(status: Booking["status"]) {
  return status !== "COMPLETED" && status !== "CANCELLED"
}

function filterByTab(bookings: Booking[], tab: string) {
  if (tab === "active") return bookings.filter((b) => isActiveBooking(b.status))
  if (tab === "completed") return bookings.filter((b) => b.status === "COMPLETED")
  if (tab === "cancelled") return bookings.filter((b) => b.status === "CANCELLED")
  return bookings
}

export default function BookingsTable() {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [qtyLoading, setQtyLoading] = useState(false)
  const [services, setServices] = useState<Service[]>([])
  const [ownersNote, setOwnersNote] = useState("")
  const [statusLoad, setStatusLoad] = useState<{ [key: string]: boolean }>({})
  const [paymentLoad, setPaymentLoad] = useState<{ [key: string]: boolean }>({})
  const [activeTab, setActiveTab] = useState("active")
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "highest" | "lowest">("newest")

  const {
    data: bookings = [],
    isLoading,
    isFetching,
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

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.status === "PENDING").length
    const inProgress = bookings.filter((b) =>
      ["ACCEPTED", "PROCESSING"].includes(b.status)
    ).length
    const ready = bookings.filter((b) => b.status === "READY FOR PICKUP").length
    const unpaid = bookings.filter(
      (b) => b.paymentStatus !== "PAID" && isActiveBooking(b.status)
    ).length

    return { pending, inProgress, ready, unpaid }
  }, [bookings])

  const filteredBookings = useMemo(() => {
    const tabbed = filterByTab(bookings, activeTab)
    const searched = tabbed.filter((b) => {
      const query = searchTerm.trim().toLowerCase()
      if (!query) return true
      return (
        b.bookingNumber.toLowerCase().includes(query) ||
        b.customer.toLowerCase().includes(query) ||
        b.instructions.toLowerCase().includes(query)
      )
    })

    return [...searched].sort((a, b) => {
      if (sortBy === "highest") return b.total - a.total
      if (sortBy === "lowest") return a.total - b.total
      const dateA = new Date(a.createdAt).getTime()
      const dateB = new Date(b.createdAt).getTime()
      return sortBy === "oldest" ? dateA - dateB : dateB - dateA
    })
  }, [bookings, activeTab, searchTerm, sortBy])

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
        title: "Status updated",
        description: `Booking is now ${updated.status.toLowerCase()}.`,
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
        title: "Payment updated",
        description: `Payment status is now ${updated.paymentStatus.toLowerCase()}.`,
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
        title: "Saved",
        description: "Booking details updated successfully.",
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

  const renderBookingCard = (b: Booking) => {
    const isLocked = b.status === "COMPLETED" || b.status === "CANCELLED"
    const serviceCount = b.services.reduce((sum, s) => sum + s.quantity, 0)

    return (
      <Card
        key={b.id}
        className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow"
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-2">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 shrink-0 text-gray-500" />
                <span className="font-semibold text-gray-900 truncate">
                  {b.bookingNumber}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <BookingStatusBadge status={b.status} />
                <Badge
                  className={cn(
                    paymentBadgeColors[b.paymentStatus],
                    "font-medium text-xs"
                  )}
                >
                  {b.paymentStatus}
                </Badge>
              </div>
            </div>
            <p className="text-lg font-bold text-gray-900 shrink-0">₱{b.total}</p>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <User className="h-4 w-4 shrink-0" />
            <span className="truncate">{b.customer}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>{b.createdAt}</span>
          </div>

          <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm">
            <p className="font-medium text-gray-900">
              {b.services.length} service{b.services.length !== 1 ? "s" : ""} ·{" "}
              {serviceCount} item{serviceCount !== 1 ? "s" : ""}
            </p>
            {b.services.length > 0 && (
              <p className="text-gray-500 truncate mt-0.5">
                {b.services.map((s) => `${s.name} ×${s.quantity}`).join(", ")}
              </p>
            )}
          </div>

          {b.instructions && (
            <p className="text-sm text-gray-500 italic line-clamp-2">
              &ldquo;{b.instructions}&rdquo;
            </p>
          )}
        </CardContent>

        <CardFooter className="flex flex-col gap-2 border-t border-gray-100 pt-4">
          <Button
            variant="brand"
            size="sm"
            className="w-full"
            onClick={() => setSelectedBooking(b)}
          >
            View Details
          </Button>

          <div className="grid grid-cols-2 gap-2 w-full">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={statusLoad[b.id] || isLocked}
                  className="w-full"
                >
                  {statusLoad[b.id] ? (
                    "Updating..."
                  ) : (
                    <>
                      Status
                      <ChevronDown className="ml-1 h-3.5 w-3.5" />
                    </>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {STATUS_OPTIONS.map((s) => (
                  <DropdownMenuItem
                    key={s}
                    disabled={s === b.status}
                    onClick={() => updateStatus(b.id, s)}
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
                  disabled={paymentLoad[b.id] || isLocked}
                  className="w-full"
                >
                  {paymentLoad[b.id] ? (
                    "Updating..."
                  ) : (
                    <>
                      <CreditCard className="mr-1 h-3.5 w-3.5" />
                      Payment
                      <ChevronDown className="ml-1 h-3.5 w-3.5" />
                    </>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {PAYMENT_OPTIONS.map((s) => (
                  <DropdownMenuItem
                    key={s}
                    disabled={s === b.paymentStatus}
                    onClick={() => updatePaymentStatus(b.id, s)}
                  >
                    {s}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardFooter>
      </Card>
    )
  }

  const renderSkeleton = () => (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="border border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex justify-between">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-6 w-16" />
            </div>
            <div className="flex gap-2 mt-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-14 w-full rounded-lg" />
          </CardContent>
          <CardFooter className="flex flex-col gap-2 border-t pt-4">
            <Skeleton className="h-9 w-full" />
            <div className="grid grid-cols-2 gap-2 w-full">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          </CardFooter>
        </Card>
      ))}
    </div>
  )

  const renderEmptyState = (tab: string) => (
    <div className="text-center py-16">
      <ClipboardList className="h-16 w-16 text-gray-300 mx-auto mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {searchTerm
          ? "No bookings match your search"
          : `No ${tab !== "all" ? tab : ""} bookings yet`}
      </h3>
      <p className="text-gray-600 max-w-sm mx-auto">
        {searchTerm
          ? "Try a different booking number, customer name, or clear the search."
          : "New customer bookings will show up here as they come in."}
      </p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <PageHeader
        headerLabel="Bookings"
        subHeaderLabel="Manage and track all customer orders"
      />

      <div className="p-4 md:p-6 space-y-6">
        {!isLoading && bookings.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Pending", value: stats.pending, color: "text-yellow-700 bg-yellow-50 border-yellow-100" },
              { label: "In Progress", value: stats.inProgress, color: "text-purple-700 bg-purple-50 border-purple-100" },
              { label: "Ready for Pickup", value: stats.ready, color: "text-orange-700 bg-orange-50 border-orange-100" },
              { label: "Unpaid (Active)", value: stats.unpaid, color: "text-red-700 bg-red-50 border-red-100" },
            ].map((stat) => (
              <Card key={stat.label} className={cn("border shadow-sm", stat.color)}>
                <CardContent className="p-4">
                  <p className="text-xs font-medium opacity-80">{stat.label}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="search"
                placeholder="Search by booking #, customer, or notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="booking-sort" className="text-sm font-medium text-gray-700 shrink-0">
                Sort
              </label>
              <select
                id="booking-sort"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as typeof sortBy)
                }
                className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white text-sm"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="highest">Highest total</option>
                <option value="lowest">Lowest total</option>
              </select>

              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
                className="shrink-0"
              >
                <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} />
              </Button>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full md:w-auto grid-cols-2 md:grid-cols-4 h-auto">
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          {["active", "completed", "cancelled", "all"].map((tab) => (
            <TabsContent key={tab} value={tab} className="mt-6">
              {isLoading ? (
                renderSkeleton()
              ) : filteredBookings.length === 0 ? (
                renderEmptyState(tab)
              ) : (
                <>
                  <p className="text-sm text-gray-500 mb-4">
                    Showing {filteredBookings.length} booking
                    {filteredBookings.length !== 1 ? "s" : ""}
                  </p>
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredBookings.map(renderBookingCard)}
                  </div>
                </>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <BookingDetailDialog
        booking={selectedBooking}
        services={services}
        ownersNote={ownersNote}
        qtyLoading={qtyLoading}
        onClose={() => setSelectedBooking(null)}
        onOwnersNoteChange={setOwnersNote}
        onActualQuantityChange={handleActualQuantityChange}
        onSave={saveServiceQuantities}
      />
    </div>
  )
}
