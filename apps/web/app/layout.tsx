import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { getServerSession } from "next-auth";
import SessionProvider from "@/components/SessionProvider";
import Providers from "@/components/Providers";
import NotificationProvider from "@/components/NotificationProvider";
import { Toaster } from "@/components/ui/toaster";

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
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg focus:ring-2 focus:ring-purple-500"
        >
          Skip to main content
        </a>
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
