"use client";

import { useAuthStore } from "@/lib/auth.client";

export function useAccess() {
  const { isAuthenticated, user } = useAuthStore();

  const hasRole = (role: string) => user?.role?.name === role;

  const can = (permission: string) =>
    user?.role?.permissions?.some((rp) => rp.permission.name === permission) ??
    false;

  return {
    isAuthenticated,
    user,
    hasRole,
    can,
  };
}
