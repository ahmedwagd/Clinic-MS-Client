import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";

export const GET = withAuth(
  async (req, user) => {
    return NextResponse.json([{ id: "1", name: "Ahmed" }]);
  },
  { permission: "view_users" }
);
