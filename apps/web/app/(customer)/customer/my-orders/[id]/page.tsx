"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Phone,
  Store,
  CheckCircle2,
  Truck,
  Package,
  Clipboard,
  Star,
} from "lucide-react";
import Loader from "@/components/Loader";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { statusColors, type BookingStatus } from "@/lib/utils";

export default function OrderDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [loadingReview, setLoadingReview] = useState(false);

  const { data: order, isLoading, error } = useQuery({
    queryKey: ["booking", id],
    queryFn: async () => {
      const res = await fetch(`/api/bookings/customer/${id}`);
      if (!res.ok) throw new Error("Failed to fetch booking");
      return res.json();
    },
  });

  const cancelMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/bookings/customer/${id}/cancel`, {
        method: "PATCH",
      });
      if (!res.ok) throw new Error("Failed to cancel order");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["booking", id] });
      setOpen(false);
      router.refresh();
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {
        isLoading ? (
          <div className="flex justify-center items-center h-[calc(100vh-64px)] bg-gray-50">
            <Loader />
          </div>
        ) : error ? (
          <p className="p-4 text-red-500 flex justify-center bg-gray-50">
            {(error as Error)?.message ?? "Failed to load order"}
          </p>
        ) : (
        <div className="px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <Link className="flex items-center text-gray-600 hover:text-gray-800 mb-4" href={'/customer/my-orders'}>
              <ArrowLeft size={16} className="mr-2" />
              Back to Orders
            </Link>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <p className="text-sm font-bold text-gray-900">
                      ORDER NO. {order.bookingNumber}
                    </p>
                    <span
                      className={`px-3 py-1 text-sm font-medium rounded-full text-white ${
                        statusColors[order.status as BookingStatus] || "bg-gray-600"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left column - Order Details */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                  <Package className="mr-2" size={20} />
                  Order Details
                </h3>

                {/* Shop + Date */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">
                      Shop Information
                    </h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-start">
                        <Store className="mr-2 mt-0.5 flex-shrink-0" size={16} />
                        <div>
                          <div className="font-medium text-gray-900">
                            {order.shop?.name}
                          </div>
                          <div>{order.shop?.address}</div>
                          <div>{order.shop?.openingHours}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">
                      Booking Date
                    </h4>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="mr-2" size={16} />
                      {new Date(order.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Services */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Items</h4>
                  <div className="space-y-4">
                    {order.bookingServices.map((bs: any) => (
                      <div
                        key={bs.id}
                        className="flex justify-between items-start py-3 border-b border-gray-100 last:border-b-0"
                      >
                        <div>
                          <div className="font-medium text-gray-900">
                            {bs.service.name}
                          </div>

                          {/* Requested vs Actual message */}
                          {bs.actualQuantity !== undefined && bs.actualQuantity !== null ? (
                            <div className="text-sm text-gray-500">
                              You ordered {bs.quantity}, we processed {bs.actualQuantity}
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500">
                              You ordered {bs.quantity}
                            </div>
                          )}

                          {/* Optional: show individual prices */}
                          <div className="text-sm text-gray-500">
                            ₱{bs.price} per quantity
                          </div>
                        </div>

                        <div className="text-right font-medium text-gray-900">
                          ₱{((bs.actualQuantity ?? bs.quantity) * bs.price).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-lg font-semibold text-gray-900 pt-3 border-t border-gray-200">
                    <span>Total</span>
                    <span>₱{order.total.toFixed(2)}</span>
                  </div>
                </div>

                {/* Notes */}
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="font-medium text-gray-900 mb-2">Order Notes</p>
                  <div className="text-sm text-gray-500 py-4">
                    {order.instructions || "No additional notes for this order."}
                  </div>
                </div>

                {order.ownersNote && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="font-medium text-gray-900 mb-2">Shop Owner's Note</p>
                    <div className="text-sm text-gray-500 py-4">
                      {order.ownersNote}
                    </div>
                  </div>
                )}

                {/* Leave a Review */}
                {order.status === "COMPLETED" && !order.Review?.[0] && (
                  <div className="mt-8 border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <Star className="text-yellow-500" size={20} />
                      Rate Your Experience
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">
                      How was your experience with {order.shop.name}?
                    </p>
                    <Button onClick={() => setOpen(true)} className="bg-purple-600">Leave a Review</Button>

                    <Dialog open={open} onOpenChange={setOpen}>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Leave a Review</DialogTitle>
                          <DialogDescription>
                            Your feedback helps the shop improve their service.
                          </DialogDescription>
                        </DialogHeader>

                        <form
                          onSubmit={async (e) => {
                            setLoadingReview(true);
                            e.preventDefault();
                            const form = e.target as HTMLFormElement;
                            const comment = (form.elements.namedItem("comment") as HTMLTextAreaElement).value;

                            const res = await fetch(`/api/review`, {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                bookingId: order.id,
                                shopId: order.shop.id,
                                rating,
                                comment,
                              }),
                            });

                            if (res.ok) {
                              toast({
                                title: "Thank you!",
                                description: "Your review has been submitted successfully.",
                              });
                              queryClient.invalidateQueries({ queryKey: ["booking", id] });
                              setOpen(false);
                              setLoadingReview(false);
                            }
                          }}
                          className="space-y-5"
                        >
                          {/* Star Rating */}
                          <div>
                            <label htmlFor="review-rating" className="block text-sm font-medium mb-2">Rating</label>
                            <div id="review-rating" className="flex gap-1" role="radiogroup" aria-label="Star rating">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  role="radio"
                                  aria-checked={rating === n}
                                  aria-label={`Rate ${n} star${n > 1 ? "s" : ""}`}
                                  onClick={() => setRating(n)}
                                  className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                >
                                  <Star
                                    className={`w-6 h-6 transition-colors ${
                                      n <= rating
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "text-gray-300 hover:text-yellow-300"
                                    }`}
                                    aria-hidden="true"
                                  />
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Comment Box */}
                          <div>
                            <label className="block text-sm font-medium mb-2">Comment</label>
                            <textarea
                              name="comment"
                              rows={4}
                              className="border rounded-lg p-3 w-full resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                              placeholder="Share your thoughts about the service..."
                            />
                          </div>

                          <DialogFooter className="flex justify-end gap-2 pt-2">
                            <Button variant="outline" onClick={() => setOpen(false)}>
                              Cancel
                            </Button>
                            <Button type="submit" disabled={loadingReview} className="bg-blue-600">
                              {loadingReview ? "Submitting Review..." : "Submit Review"}
                            </Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}

                {/* If user already left a review */}
                {order.Review?.[0] && (
                  <div className="mt-8 border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Star className="text-yellow-500 fill-yellow-500" size={20} />
                      Your Review
                    </h3>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(order.Review[0].rating || 0)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-sm text-gray-700">{order.Review[0].comment}</p>
                  </div>
                )}

                {["PENDING", "ACCEPTED"].includes(order.status) && (
                  <>
                    <div className="mt-6 pt-3 border-t">
                      <Button
                        variant="destructive"
                        onClick={() => setOpen(true)}
                        disabled={cancelMutation.isPending}
                      >
                        {cancelMutation.isPending ? "Cancelling..." : "Cancel Order"}
                      </Button>
                    </div>

                    <Dialog open={open} onOpenChange={setOpen}>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Cancel this order?</DialogTitle>
                          <DialogDescription>
                            This action cannot be undone. Once cancelled, the shop will be notified and you won’t be able to revert it.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setOpen(false)}
                            disabled={cancelMutation.isPending}
                          >
                            Keep Order
                          </Button>
                          <Button
                            variant="destructive"
                            onClick={() => cancelMutation.mutate()}
                            disabled={cancelMutation.isPending}
                          >
                            {cancelMutation.isPending ? "Cancelling..." : "Confirm Cancel"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </>
                )}
              </div>
            </div>

            {/* Right column - Tracking */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-6 flex items-center">
                  <Truck className="mr-2" size={20} />
                  Tracking
                </h3>

                <div className="space-y-4 text-sm">
                  {[
                    "PENDING",
                    "ACCEPTED",
                    "PROCESSING",
                    "READY FOR PICKUP",
                    "COMPLETED",
                  ].map((step, index, arr) => {
                    const isCancelled = order.status === "CANCELLED";
                    const completed =
                      !isCancelled &&
                      (step === order.status ||
                        arr.indexOf(step) < arr.indexOf(order.status));

                    return (
                      <div key={step} className="flex items-start">
                        <div className="flex-shrink-0">
                          {completed ? (
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm ${
                                statusColors[step] || "bg-gray-400"
                              }`}
                            >
                              <CheckCircle2 className="w-5 h-5" />
                            </div>
                          ) : (
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm">
                              <div className="w-3 h-3 bg-gray-400 rounded-full" />
                            </div>
                          )}
                          {index < arr.length - 1 && (
                            <div
                              className={`w-0.5 h-12 ml-4 mt-2 ${
                                completed && !isCancelled ? "bg-green-200" : "bg-gray-200"
                              }`}
                            />
                          )}
                        </div>
                        <div className="ml-4 flex-1">
                          <div
                            className={`font-medium ${
                              completed ? "text-gray-900" : "text-gray-500"
                            }`}
                          >
                            {step}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

              {order.shop?.shopPhone && (
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                    <Clipboard className="mr-2" size={20} />
                    Contact
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">
                        Shop Contact
                      </h4>
                      <div className="flex items-center text-purple-600 text-sm">
                        <Phone className="mr-2" size={16} />
                        {order.shop.shopPhone}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
          
        )
      }
    </div>
  );
}
