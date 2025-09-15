"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag,
  Package,
  User,
  Bell,
  SquareUser,
  LogOut,
  LayoutDashboard,
  ChartNoAxesCombined,
  WashingMachine,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import NotificationModal from "@/components/NotificationModal";
import { Badge } from "@/components/ui/badge";
import Pusher from "pusher-js";

export default function SideNav() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // fetch unread count on mount
  useEffect(() => {
    if (session?.user?.id) {
      fetch("/api/notification")
        .then(async (res) => {
          if (!res.ok) throw new Error("Failed to fetch notifications");
          const text = await res.text(); // get raw response
          return text ? JSON.parse(text) : []; // fallback to empty array
        })
        .then((data: any[]) => {
          const unread = data.filter((n) => !n.read).length;
          setUnreadCount(unread);
        })
        .catch((err) => {
          console.error("Error fetching notifications:", err);
          setUnreadCount(0);
        });
    }
  }, [session]);

  // listen to Pusher for new notifications
  useEffect(() => {
    if (!session?.user?.id) return;

    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    });

    const channel = pusher.subscribe(`user-${session.user.id}`);
    channel.bind("new-notification", (data: any) => {
      setUnreadCount((prev) => prev + 1); // increment unread count
    });

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
      pusher.disconnect();
    };
  }, [session?.user?.id]);

  const customerNav = [
    { name: "Shops", icon: WashingMachine, href: "/customer/shops" },
    { name: "My Orders", icon: Package, href: "/customer/my-orders" },
    { name: "Profile", icon: User, href: "/customer/profile" },
  ];

  const ownerNav = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/owner/dashboard" },
    { name: "Bookings", icon: ShoppingBag, href: "/owner/bookings" },
    { name: "Services", icon: Package, href: "/owner/services" },
    { name: "Customers", icon: SquareUser, href: "/owner/customers" },
    { name: "Reports", icon: ChartNoAxesCombined, href: "/owner/reports" },
    { name: "Profile", icon: User, href: "/owner/profile" },
  ];

  const navigationItems = session?.user.role === "business" ? ownerNav : customerNav;

  return (
    <div className="w-64 bg-white h-screen">
      <div className="p-6 border-b">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 bg-clip-text text-transparent">
          Laundry Mate
        </h1>
      </div>

      <nav className="space-y-2">
        {navigationItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <button
              key={item.name}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                isActive
                  ? "bg-pink-100 text-accentPink border-r-4 border-accentPink"
                  : "text-gray-600 hover:bg-pink-100"
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.name}</span>
            </button>
          );
        })}

        {/* 🔔 Notifications */}
        <button
          onClick={() => setNotifOpen(true)}
          className="relative w-full flex items-center space-x-3 px-4 py-3 text-left text-gray-600 hover:bg-pink-100 transition-colors"
        >
          <Bell size={20} />
          <span className="font-medium">Notifications</span>
          {unreadCount > 0 && (
            <Badge className="ml-auto bg-red-500 text-white">{unreadCount}</Badge>
          )}
        </button>

        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center space-x-3 px-4 py-3 text-left text-gray-600 hover:bg-pink-100 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </nav>

      <NotificationModal
        open={notifOpen}
        onOpenChange={setNotifOpen}
        onClearUnread={() => setUnreadCount(0)}
      />
    </div>
  );
}
