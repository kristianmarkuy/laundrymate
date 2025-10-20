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
  createdAt: string;
  read?: boolean;
}

interface NotificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClearUnread: () => void;
}

export default function NotificationModal({
  open,
  onOpenChange,
  onClearUnread,
}: NotificationModalProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    if (!open) return;

    let isMounted = true;
    setLoading(true);

    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notification");
        const data: Notification[] = await res.json();
        if (!isMounted) return;

        setNotifications(data);

        const unread = data.filter((n) => !n.read);
        if (unread.length > 0) {
          await fetch("/api/notification", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ notificationIds: unread.map((n) => n.id) }),
          });
          setNotifications((prev) =>
            prev.map((n) => (unread.some((u) => u.id === n.id) ? { ...n, read: true } : n))
          );
          onClearUnread();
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
  }, [open, onClearUnread]);

  const markAsRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );

    try {
      await fetch("/api/notification", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      });
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length === 0) return;

    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    try {
      await fetch("/api/notification", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: unreadIds }),
      });
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const filteredNotifications =
    filter === "unread"
      ? notifications.filter((n) => !n.read)
      : notifications;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Notifications</DialogTitle>
        </DialogHeader>

        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            <Button
              variant={filter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("all")}
            >
              All
            </Button>
            <Button
              variant={filter === "unread" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter("unread")}
            >
              Unread
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={markAllAsRead}
            disabled={notifications.every((n) => n.read)}
          >
            Mark all as read
          </Button>
        </div>

        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="p-4 border border-l-4 rounded-lg bg-gray-50 animate-pulse"
                >
                  <div className="space-y-2">
                    <div className="h-3 w-3/4 bg-gray-200 rounded" />
                    <div className="h-3 w-1/2 bg-gray-200 rounded" />
                  </div>
                  <div className="h-3 w-24 bg-gray-200 rounded mt-3" />
                </div>
              ))}
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              No notifications
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 border border-l-4 rounded-lg ${
                  !notification.read ? "bg-blue-50 border-accentPink" : "bg-white"
                } hover:bg-gray-50 transition-colors`}
              >
                <div className="flex justify-between items-start">
                  <p className="text-sm text-gray-700">
                    {notification.message}
                  </p>
                  {!notification.read && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markAsRead(notification.id)}
                    >
                      Mark as read
                    </Button>
                  )}
                </div>
                <span className="text-xs text-gray-400 mt-1 block">
                  {new Date(notification.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
