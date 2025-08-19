// lib/api-auth.ts
import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose";

export function withAuth(
  handler: (req: NextRequest, user: any) => Promise<NextResponse>,
  options?: { role?: string; permission?: string }
) {
  return async (req: NextRequest) => {
    const token = req.cookies.get("accessToken")?.value;
    if (!token)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const decoded = jose.decodeJwt(token) as any;
    if (!decoded)
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });

    const role = decoded.role?.name;
    const permissions: string[] = decoded.role?.permissions || [];

    if (options?.role && options.role !== role) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (options?.permission && !permissions.includes(options.permission)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return handler(req, decoded);
  };
}
