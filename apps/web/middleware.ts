import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // --- Block access to login/signup for logged-in users ---
  if (token && (pathname === "/login" || pathname === "/signup")) {
    const url = req.nextUrl.clone();
    url.pathname = token.role === "business" ? "/owner/profile" : "/customer/profile";
    return NextResponse.redirect(url);
  }

  // --- Require auth for protected routes (/customer, /owner) ---
  if (!token && (pathname.startsWith("/customer") || pathname.startsWith("/owner"))) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // --- Role protection ---
  if (pathname.startsWith("/customer") && token?.role !== "customer") {
    const url = req.nextUrl.clone();
    url.pathname = token?.role === "business" ? "/owner/profile" : "/login";
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/owner") && token?.role !== "business") {
    const url = req.nextUrl.clone();
    url.pathname = token?.role === "customer" ? "/customer/profile" : "/login";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/customer/:path*", "/owner/:path*", "/login", "/signup"],
};
