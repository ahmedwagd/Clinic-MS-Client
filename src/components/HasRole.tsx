("use client");
import { useAuth } from "@/hooks/useAuth";

export function HasRole({
  role,
  children,
}: {
  role: string;
  children: React.ReactNode;
}) {
  const { hasRole } = useAuth();
  return hasRole(role) ? <>{children}</> : null;
}
