"use client";
import { useAuth } from "@/hooks/useAuth";

export function Can({
  permission,
  children,
}: {
  permission: string;
  children: React.ReactNode;
}) {
  const { can } = useAuth();
  return can(permission) ? <>{children}</> : null;
}
