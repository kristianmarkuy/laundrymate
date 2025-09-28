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
  Menu,
  X,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useState, useEffect, useMemo } from "react";
import NotificationModal from "@/components/NotificationModal";
import { Badge } from "@/components/ui/badge";
import Pusher from "pusher-js";
import { motion, AnimatePresence } from "framer-motion";
import Image  from "next/image";
import LMlogo from "@/public/images/logo.png";

export default function SideNav({initialRole}: {initialRole?: string}) {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = session?.user?.role ?? initialRole;

  // fetch unread count on mount
  useEffect(() => {
    if (session?.user?.id) {
      fetch("/api/notification")
        .then(async (res) => {
          if (!res.ok) throw new Error("Failed to fetch notifications");
          const text = await res.text();
          return text ? JSON.parse(text) : [];
        })
        .then((data: any[]) => {
          const unread = data.filter((n) => !n.read).length;
          setUnreadCount(unread);
        })
        .catch(() => setUnreadCount(0));
    }
  }, [session]);

  // listen to Pusher for new notifications
  useEffect(() => {
    if (!session?.user?.id) return;

    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    });

    const channel = pusher.subscribe(`user-${session.user.id}`);
    channel.bind("new-notification", () => {
      setUnreadCount((prev) => prev + 1);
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

  const navigationItems = useMemo(() => {
    return role === "business" ? ownerNav : customerNav;
  }, [role]);

  const NavLinks = () => (
    <nav className="space-y-2">
      {navigationItems.map((item) => {
        const isActive = pathname.startsWith(item.href);
        return (
          <button
            key={item.name}
            onClick={() => {
              router.push(item.href);
              setMobileOpen(false); // close drawer on click
            }}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-left text-sm transition-colors ${
              isActive
                ? "bg-pink-100 text-accentPink border-r-4 rounded-md border-accentPink"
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
        className="relative w-full flex items-center space-x-3 px-4 py-3 text-left text-sm text-gray-600 hover:bg-pink-100 transition-colors"
      >
        <Bell size={20} />
        <span className="font-medium">Notifications</span>
        {unreadCount > 0 && (
          <Badge className="ml-auto bg-red-500 text-white">{unreadCount}</Badge>
        )}
      </button>

      <button
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="w-full flex items-center space-x-3 px-4 py-3 text-left text-sm text-gray-600 hover:bg-pink-100 transition-colors"
      >
        <LogOut size={20} />
        <span className="font-medium">Logout</span>
      </button>
    </nav>
  );

  return (
    <>
      {/* Mobile menu toggle (fixed to edge) */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 right-4 z-50 md:hidden p-2 bg-white rounded-full shadow-lg"
      >
        <AnimatePresence mode="wait" initial={false}>
          {mobileOpen ? (
            <motion.div
              key="close"
              initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <X size={28} />
            </motion.div>
          ) : (
            <motion.div
              key="menu"
              initial={{ opacity: 0, rotate: 90, scale: 0.8 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -90, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <Menu size={28} />
            </motion.div>
          )}
        </AnimatePresence>
      </button>

      {/* Sidebar (desktop) */}
      <div className="hidden md:flex md:flex-col w-64 bg-white h-screen">
        <div className="p-4 border-b">
          <Image
            src={LMlogo}
            alt="Laundry Mate Logo"
            className="mb-2"
          />
        </div>
        <NavLinks />
      </div>

      {/* Mobile drawer with animation */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed left-0 top-0 z-50 w-64 h-full bg-white shadow-lg"
            >
              <div className="p-4 border-b">
                <Image
                  src={LMlogo}
                  alt="Laundry Mate Logo"
                  className="mb-2"
                />
              </div>
              <NavLinks />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Notifications Modal */}
      <NotificationModal
        open={notifOpen}
        onOpenChange={() => setNotifOpen(false)}
        onClearUnread={() => setUnreadCount(0)}
      />
    </>
  );
}
