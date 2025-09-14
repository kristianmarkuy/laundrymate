"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Notification {
  id: string;
  message: string;
  type: string;
  createdAt: string;
  read?: boolean;
}

export default function NotificationModal({
  open,
  onOpenChange,
  onClearUnread,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClearUnread: () => void;
}) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (open) {
      fetch("/api/notification")
        .then((res) => res.json())
        .then((data: Notification[]) => {
          setNotifications(data);

          // collect unread IDs
          const unreadIds = data.filter((n) => !n.read).map((n) => n.id);

          if (unreadIds.length > 0) {
            fetch("/api/notification", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ notificationIds: unreadIds }),
            }).then(() => {
              setNotifications((prev) =>
                prev.map((n) =>
                  unreadIds.includes(n.id) ? { ...n, read: true } : n
                )
              );
              onClearUnread();
            });
          }
        });
    }
  }, [open, onClearUnread]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl z-50 shadow-xl border border-gray-200 bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900">
            Notifications
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 max-h-80 overflow-y-auto mt-2">
          {notifications.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-10">
              No notifications yet.
            </p>
          )}

          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-lg border transition-all duration-200 ${
                n.read
                  ? "bg-white border-gray-200 hover:bg-gray-50"
                  : "bg-blue-50 border-blue-200 shadow-md"
              }`}
            >
              <p className="text-sm text-gray-800">{n.message}</p>
              <p className="text-xs text-gray-400 mt-1">
                {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        <div className="flex justify-end mt-4">
          <Button
            variant="outline"
            className="hover:bg-gray-100 transition-colors"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
