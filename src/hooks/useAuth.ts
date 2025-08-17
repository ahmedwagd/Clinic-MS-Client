"use client";
import { useAuthStore } from "@/store/auth.store";
import api from "@/lib/api";

export function useAuth() {
  const { user, accessToken, isAuthenticated, setAuth, clearAuth } =
    useAuthStore();

  async function login(email: string, password: string) {
    const res = await api.post("/auth/login", { email, password });
    const { user, accessToken } = res.data;
    setAuth(user, accessToken);
    return res.data;
  }

  async function logout() {
    await api.post("/auth/logout");
    clearAuth();
    document.cookie = "accessToken=; Max-Age=0; path=/;";
  }

  async function refresh() {
    const res = await api.post("/auth/refresh");
    setAuth(user!, res.data.accessToken);
    return res.data.accessToken;
  }

  async function fetchMe() {
    try {
      const res = await api.get("/auth/me");
      if (accessToken) setAuth(res.data, accessToken);
      return res.data;
    } catch {
      clearAuth();
      return null;
    }
  }

  function hasRole(role: string) {
    return user?.role?.name === role;
  }

  function can(permission: string) {
    return (
      user?.role?.permissions?.some(
        (rp) => rp.permission.name === permission
      ) ?? false
    );
  }

  return {
    user,
    accessToken,
    isAuthenticated,
    login,
    logout,
    refresh,
    fetchMe,
    hasRole,
    can,
  };
}
