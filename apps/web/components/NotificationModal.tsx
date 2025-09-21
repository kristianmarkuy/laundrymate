"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";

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
  const [loading, setLoading] = useState(false);

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
    });

  useEffect(() => {
    if (!open || notifications.length > 0) return;

    let isMounted = true;
    setLoading(true);

    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notification");
        const data: Notification[] = await res.json();
        if (!isMounted) return;

        setNotifications(data);

        // Mark unread notifications as read
        const unreadIds = data.filter((n) => !n.read).map((n) => n.id);
        if (unreadIds.length > 0) {
          try {
            await fetch("/api/notification", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ notificationIds: unreadIds }),
            });

            if (!isMounted) return;

            setNotifications((prev) =>
              prev.map((n) =>
                unreadIds.includes(n.id) ? { ...n, read: true } : n
              )
            );

            onClearUnread();
          } catch (err) {
            console.error("Failed to mark notifications as read:", err);
          }
        }
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchNotifications();

    return () => {
      isMounted = false;
    };
  }, [open, onClearUnread, notifications.length]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-xl z-50 shadow-lg border border-gray-200 bg-white">
        <DialogHeader className="bg-gradient-to-r from-purple-500 to-indigo-500 rounded-t-xl px-4 py-3">
          <DialogTitle className="text-lg font-semibold text-white">
            Notifications
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 max-h-[70vh] overflow-y-auto p-3">
          {loading && (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="animate-spin h-6 w-6 text-gray-500" />
            </div>
          )}

          {!loading && notifications.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <p className="text-sm text-gray-500">You're all caught up 🎉</p>
            </div>
          )}

          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-lg border-l-4 transition-all duration-200 ${
                n.read
                  ? "bg-gray-50 border-gray-300 hover:bg-gray-100"
                  : "bg-blue-50 border-pink-400 shadow-sm"
              }`}
            >
              <p className="text-sm font-medium text-gray-800">{n.message}</p>
              <p className="text-xs text-gray-500 mt-1">{formatDate(n.createdAt)}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
