"use client";

import { useEffect, useState } from "react";
import { fetchMe } from "@/lib/auth.client";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      await fetchMe();
      setLoading(false);
    }
    init();
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;

  return <>{children}</>;
}
