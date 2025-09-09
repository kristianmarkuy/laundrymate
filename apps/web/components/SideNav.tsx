'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ShoppingBag, Package, User, Bell, SquareUser, LogOut, LayoutDashboard, ChartNoAxesCombined, WashingMachine } from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';

export default function SideNAv() {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  // Define nav items for each role
  const customerNav = [
    { name: "Shops", icon: WashingMachine, href: "/customer/shops" },
    { name: "My Orders", icon: Package, href: "/customer/my-orders" },
    { name: "Profile", icon: User, href: "/customer/profile" },
    // { name: "Notifications", icon: Bell, href: "/customer/notifications" },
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
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 bg-clip-text text-transparent">Laundry Mate</h1>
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
            <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full flex items-center space-x-3 px-4 py-3 text-left text-gray-600 hover:bg-pink-100 transition-colors"
            >
                <LogOut size={20} />
                <span className="font-medium">Logout</span>
            </button>
      </nav>
    </div>
  );
}
