import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  // Check if target is /api, but ignore /api/chat
  if (request.nextUrl.pathname.startsWith("/api") && !request.nextUrl.pathname.startsWith("/api/chat")) {
    // Strip "/api" and forward to backend port 8080
    // e.g., /api/customer/register -> http://localhost:8080/customer/register
    const backendPath = request.nextUrl.pathname.replace(/^\/api/, "");
    const query = request.nextUrl.search;
    const backendUrl = new URL(`${backendPath}${query}`, "http://localhost:8080");

    return NextResponse.rewrite(backendUrl);
  }
}

// Intercept all routes starting with /api
export const config = {
  matcher: ["/api/:path*"],
};
