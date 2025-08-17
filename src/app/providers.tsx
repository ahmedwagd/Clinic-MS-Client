// app/providers.tsx
"use client";
import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import api from "@/lib/api";

export function Providers({ children }: { children: React.ReactNode }) {
  const { setAuth, clearAuth } = useAuthStore();

  useEffect(() => {
    async function hydrate() {
      try {
        const res = await api.get("/auth/me");
        const token = document.cookie
          .split("; ")
          .find((row) => row.startsWith("accessToken="))
          ?.split("=")[1];
        if (token) setAuth(res.data, token);
      } catch {
        clearAuth();
      }
    }
    hydrate();
  }, []);

  return <>{children}</>;
}
