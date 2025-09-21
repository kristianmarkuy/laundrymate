import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { getServerSession } from "next-auth";
import SessionProvider from "@/components/SessionProvider";
import Providers from "@/components/Providers";
import NotificationProvider from "@/components/NotificationProvider";
import { Toaster } from "@/components/ui/toaster";

export const dynamic = "force-dynamic";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Laundry Mate",
  description: "A Laundry Booking Application",
  icons: {
    icon: "/favicon.ico",
  },
  manifest: "/manifest.json",
  themeColor: "#9333ea",
  appleWebApp: {
    title: "Laundry Mate",
    statusBarStyle: "default",
    capable: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider session={session}>
          <Providers>
            <NotificationProvider>
              {children}
              <Toaster /> {/* mount once, globally */}
            </NotificationProvider>
          </Providers>
        </SessionProvider>
      </body>
    </html>
  );
}
