// lib/api.ts
"use client";
import axios from "axios";
import { useAuthStore } from "@/store/auth.store";

// ✅ Create instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000", // NestJS backend
  withCredentials: true, // send cookies (refreshToken in httpOnly cookie)
});

// ✅ Request interceptor — attach access token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ Response interceptor — auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    // If token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshRes = await axios.post(
          "/auth/refresh",
          {},
          { baseURL: api.defaults.baseURL, withCredentials: true }
        );

        const { accessToken } = refreshRes.data;

        // ✅ Update Zustand store
        const { user, setAuth } = useAuthStore.getState();
        if (user) setAuth(user, accessToken);

        // ✅ Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed → logout
        useAuthStore.getState().clearAuth();
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
