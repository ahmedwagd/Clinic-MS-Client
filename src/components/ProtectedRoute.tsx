"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth.client";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireRole?: string;
  requirePermission?: string;
}

export function ProtectedRoute({
  children,
  requireRole,
  requirePermission,
}: ProtectedRouteProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    // If not logged in → go to login
    if (!isAuthenticated) {
      router.replace("/login");
      return;
    }

    // Role-based check
    if (requireRole && user?.role?.name !== requireRole) {
      router.replace("/unauthorized");
      return;
    }

    // Permission-based check
    if (
      requirePermission &&
      !user?.role?.permissions?.some(
        (rp) => rp.permission.name === requirePermission
      )
    ) {
      router.replace("/unauthorized");
      return;
    }
  }, [isAuthenticated, user, requireRole, requirePermission, router]);

  // Don’t render until auth is resolved
  if (!isAuthenticated) return null;

  return <>{children}</>;
}
