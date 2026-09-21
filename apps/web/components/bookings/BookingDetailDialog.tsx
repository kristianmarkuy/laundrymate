"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Booking, Service, statusColors } from "@/lib/utils";

interface BookingDetailDialogProps {
  booking: Booking | null;
  services: Service[];
  ownersNote: string;
  qtyLoading: boolean;
  onClose: () => void;
  onOwnersNoteChange: (value: string) => void;
  onActualQuantityChange: (index: number, value: string) => void;
  onSave: () => void;
}

export default function BookingDetailDialog({
  booking,
  services,
  ownersNote,
  qtyLoading,
  onClose,
  onOwnersNoteChange,
  onActualQuantityChange,
  onSave,
}: BookingDetailDialogProps) {
  const isLocked =
    booking?.status === "COMPLETED" || booking?.status === "CANCELLED";

  return (
    <Dialog open={!!booking} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl rounded-xl shadow-lg text-sm">
        {booking && (
          <>
            <DialogHeader>
              <DialogTitle className="font-bold">{booking.bookingNumber}</DialogTitle>
              <DialogDescription>Overview of booking information</DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2">
                <p className="font-semibold text-gray-600">Customer:</p>
                <p className="text-gray-900">{booking.customer.toUpperCase()}</p>

                <p className="font-semibold text-gray-600">Status:</p>
                <Badge className={`${statusColors[booking.status]} text-white w-fit`}>
                  {booking.status}
                </Badge>

                <p className="font-semibold text-gray-600">Payment:</p>
                <Badge
                  className={
                    booking.paymentStatus === "PAID"
                      ? "bg-green-600 text-white w-fit"
                      : booking.paymentStatus === "UNPAID"
                      ? "bg-rose-600 text-white w-fit"
                      : "bg-yellow-600 text-white w-fit"
                  }
                >
                  {booking.paymentStatus}
                </Badge>

                <p className="font-semibold text-gray-600">Date:</p>
                <p className="text-gray-900">{booking.createdAt}</p>
              </div>

              <div className="border-t pt-2">
                <p className="font-semibold text-gray-600 mb-1">Instructions:</p>
                <p className="text-gray-800 italic">{booking.instructions || "None"}</p>
              </div>

              <div className="border-t pt-2">
                <p className="font-semibold text-gray-600 mb-2">Services:</p>
                {booking.services.length > 0 ? (
                  <div className="rounded-lg border bg-gray-50 p-3 space-y-2">
                    {services.map((s, i) => (
                      <div
                        key={s.id}
                        className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 text-sm text-gray-800"
                      >
                        <span>
                          {s.name} — Booked: {s.quantity}x
                        </span>

                        <div className="flex items-center gap-2">
                          <label htmlFor={`actual-qty-${s.id}`} className="text-gray-500 text-xs">
                            Actual:
                          </label>
                          <Input
                            id={`actual-qty-${s.id}`}
                            type="number"
                            disabled={isLocked}
                            min={0}
                            value={s.actualQuantity ?? ""}
                            onChange={(e) => onActualQuantityChange(i, e.target.value)}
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

              <div className="border-t pt-4">
                <p className="font-semibold text-lg text-gray-900 flex justify-between">
                  <span>Total:</span>
                  <span className="text-green-600">
                    ₱
                    {services.reduce(
                      (sum, s) => sum + s.price * (s.actualQuantity ?? s.quantity),
                      0
                    )}
                  </span>
                </p>
              </div>
            </div>

            <div className="border-t pt-4">
              <label htmlFor="ownersNote" className="font-semibold text-gray-600 mb-1 block">
                Owner&apos;s Note:
              </label>
              <textarea
                id="ownersNote"
                disabled={isLocked}
                value={ownersNote}
                onChange={(e) => onOwnersNoteChange(e.target.value)}
                placeholder="Add a note for this booking..."
                className="w-full rounded-lg border px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-lime-500"
                rows={3}
              />
            </div>

            <div className="pt-6 flex justify-end gap-2 border-t">
              <Button type="button" variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button
                type="button"
                variant="brandPurple"
                onClick={onSave}
                disabled={qtyLoading || isLocked}
              >
                {qtyLoading ? "Please Wait..." : "Save Changes"}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
