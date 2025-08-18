"use client";

import axios from "axios";
import { create } from "zustand";

// -----------------------------
//  Types
// -----------------------------
type Permission = {
  id: string;
  name: string;
  description: string;
  category: string;
};

type Role = {
  id: string;
  name: string;
  description: string;
  permissions: { permission: Permission }[];
};

type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
}

// -----------------------------
//  Zustand Store
// -----------------------------
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,

  setAuth: (user, accessToken, refreshToken) =>
    set({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
    }),

  clearAuth: () =>
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    }),
}));

// -----------------------------
//  Axios API Client
// -----------------------------
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3030/api/v1", // NestJS backend
  withCredentials: true, // send cookies (refreshToken)
});

// Attach access token automatically
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { refreshToken, user, setAuth } = useAuthStore.getState();

        if (!refreshToken) throw new Error("No refresh token available");

        const refreshRes = await axios.post(
          "/auth/refresh",
          { refreshToken },
          { baseURL: api.defaults.baseURL, withCredentials: true }
        );

        const { accessToken: newToken } = refreshRes.data;

        if (user) setAuth(user, newToken, refreshToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch {
        useAuthStore.getState().clearAuth();
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// -----------------------------
//  Auth Functions
// -----------------------------
export async function login(email: string, password: string) {
  const res = await api.post("/auth/login", { email, password });

  const { user, accessToken, refreshToken } = res.data;

  useAuthStore.getState().setAuth(user, accessToken, refreshToken);
  return res.data;
}

export async function logout() {
  try {
    await api.post("/auth/logout");
  } catch {
    // ignore network errors on logout
  }
  useAuthStore.getState().clearAuth();
  document.cookie = "accessToken=; Max-Age=0; path=/;";
}

export async function fetchMe() {
  try {
    const res = await api.get("/auth/me");
    const { user } = res.data;
    const { accessToken, refreshToken } = useAuthStore.getState();

    if (user && accessToken) {
      if (refreshToken) {
        useAuthStore.getState().setAuth(user, accessToken, refreshToken);
      }
    }

    return res.data;
  } catch {
    useAuthStore.getState().clearAuth();
    return null;
  }
}

export function hasRole(role: string) {
  return useAuthStore.getState().user?.role?.name === role;
}

export function can(permission: string) {
  return (
    useAuthStore
      .getState()
      .user?.role?.permissions?.some(
        (rp) => rp.permission.name === permission
      ) ?? false
  );
}

// -----------------------------
//  Default Export
// -----------------------------
export default api;
