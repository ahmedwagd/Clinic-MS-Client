import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose"; // lightweight JWT verifier

const PUBLIC_ROUTES = ["/login", "/register", "/_next", "/api/public"];

// Extract token from cookies (or headers if you want)
function getToken(req: NextRequest) {
  const token = req.cookies.get("accessToken")?.value;
  return token || null;
}

async function verifyToken(token: string) {
  try {
    const secret = new TextEncoder().encode(
      process.env.NEXT_PUBLIC_JWT_SECRET!
    );
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch (err) {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public routes
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  const token = getToken(req);
  if (!token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const payload = await verifyToken(token);
  if (!payload) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Example RBAC checks (extend this as needed)
  if (pathname.startsWith("/admin") && payload.role !== "super_admin") {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  if (
    pathname.startsWith("/reports") &&
    !(payload.permissions as string[])?.includes("view_reports")
  ) {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  return NextResponse.next();
}

// Match all routes except assets
export const config = {
  matcher: ["/((?!_next|favicon.ico).*)"],
};
