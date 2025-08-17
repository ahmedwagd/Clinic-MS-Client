"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/auth.client";

interface AccessProps {
  children: React.ReactNode;
  requireRole?: string;
  requirePermission?: string;
  redirectTo?: string; // default: "/unauthorized"
  guard?: boolean; // true = protect route, false = conditional render
}

export function Access({
  children,
  requireRole,
  requirePermission,
  redirectTo = "/unauthorized",
  guard = false,
}: AccessProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      if (guard) router.replace("/login");
      return;
    }

    let ok = true;

    if (requireRole && user?.role?.name !== requireRole) ok = false;

    if (
      requirePermission &&
      !user?.role?.permissions?.some(
        (rp) => rp.permission.name === requirePermission
      )
    )
      ok = false;

    if (!ok && guard) {
      router.replace(redirectTo);
      return;
    }

    setAllowed(ok);
  }, [
    isAuthenticated,
    user,
    requireRole,
    requirePermission,
    guard,
    redirectTo,
    router,
  ]);

  if (guard && !allowed) return null;
  return allowed ? <>{children}</> : null;
}
