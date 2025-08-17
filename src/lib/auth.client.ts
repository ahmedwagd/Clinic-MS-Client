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
type User = { id: string; email: string; name: string; role: Role };

// -----------------------------
//  Zustand Store
// -----------------------------
interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,

  setAuth: (user, token) =>
    set({ user, accessToken: token, isAuthenticated: true }),

  clearAuth: () =>
    set({ user: null, accessToken: null, isAuthenticated: false }),
}));

// -----------------------------
//  Axios API Client
// -----------------------------
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000", // NestJS backend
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
        const refreshRes = await axios.post(
          "/auth/refresh",
          {},
          { baseURL: api.defaults.baseURL, withCredentials: true }
        );

        const { accessToken } = refreshRes.data;
        const { user, setAuth } = useAuthStore.getState();

        if (user) setAuth(user, accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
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
  const { user, accessToken } = res.data;
  useAuthStore.getState().setAuth(user, accessToken);
  return res.data;
}

export async function logout() {
  await api.post("/auth/logout");
  useAuthStore.getState().clearAuth();
  document.cookie = "accessToken=; Max-Age=0; path=/;";
}

export async function fetchMe() {
  try {
    const res = await api.get("/auth/me");
    const token = useAuthStore.getState().accessToken;
    if (token) useAuthStore.getState().setAuth(res.data, token);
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
