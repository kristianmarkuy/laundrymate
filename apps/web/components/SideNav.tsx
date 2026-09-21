"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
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
  TextSearch,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { useState, useEffect, useMemo } from "react";
import NotificationModal from "@/components/NotificationModal";
import { Badge } from "@/components/ui/badge";
import Pusher from "pusher-js";
import Image from "next/image";
import LMlogo from "@/public/images/logo.png";

const SideNavMobileMenu = dynamic(() => import("@/components/SideNavMobileMenu"), {
  ssr: false,
});

export default function SideNav({ initialRole }: { initialRole?: string }) {
  const { data: session } = useSession();
  const pathname = usePathname();

  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = session?.user?.role ?? initialRole;

  useEffect(() => {
    if (session?.user?.id) {
      fetch("/api/notification")
        .then(async (res) => {
          if (!res.ok) throw new Error("Failed to fetch notifications");
          const text = await res.text();
          return text ? JSON.parse(text) : [];
        })
        .then((data: { read: boolean }[]) => {
          const unread = data.filter((n) => !n.read).length;
          setUnreadCount(unread);
        })
        .catch(() => setUnreadCount(0));
    }
  }, [session]);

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
    { name: "Reviews", icon: TextSearch, href: "/owner/reviews" },
    { name: "Profile", icon: User, href: "/owner/profile" },
  ];

  const navigationItems = useMemo(() => {
    return role === "business" ? ownerNav : customerNav;
  }, [role]);

  const NavLinks = () => (
    <nav className="space-y-2" aria-label="Main navigation">
      {navigationItems.map((item) => {
        const isActive = pathname.startsWith(item.href);
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-left text-sm transition-colors ${
              isActive
                ? "bg-pink-100 text-accentPink border-r-4 rounded-md border-accentPink"
                : "text-gray-600 hover:bg-pink-100"
            }`}
          >
            <item.icon size={20} aria-hidden="true" />
            <span className="font-medium">{item.name}</span>
          </Link>
        );
      })}

      <button
        type="button"
        onClick={() => setNotifOpen(true)}
        className="relative w-full flex items-center space-x-3 px-4 py-3 text-left text-sm text-gray-600 hover:bg-pink-100 transition-colors"
      >
        <Bell size={20} aria-hidden="true" />
        <span className="font-medium">Notifications</span>
        {unreadCount > 0 && (
          <Badge className="ml-auto bg-red-500 text-white">{unreadCount}</Badge>
        )}
      </button>

      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="w-full flex items-center space-x-3 px-4 py-3 text-left text-sm text-gray-600 hover:bg-pink-100 transition-colors"
      >
        <LogOut size={20} aria-hidden="true" />
        <span className="font-medium">Logout</span>
      </button>
    </nav>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label={mobileOpen ? "Close menu" : "Open menu"}
        aria-expanded={mobileOpen}
        className="fixed top-4 right-4 z-50 md:hidden p-2 bg-white rounded-full shadow-lg transition-transform"
      >
        {mobileOpen ? (
          <X size={28} aria-hidden="true" />
        ) : (
          <Menu size={28} aria-hidden="true" />
        )}
      </button>

      <div className="hidden md:flex md:flex-col w-64 bg-white h-screen">
        <div className="p-4 border-b">
          <Image src={LMlogo} alt="Laundry Mate Logo" className="mb-2" />
        </div>
        <NavLinks />
      </div>

      {mobileOpen && (
        <SideNavMobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)}>
          <NavLinks />
        </SideNavMobileMenu>
      )}

      <NotificationModal
        open={notifOpen}
        onOpenChange={() => setNotifOpen(false)}
        onClearUnread={() => setUnreadCount(0)}
      />
    </>
  );
}
