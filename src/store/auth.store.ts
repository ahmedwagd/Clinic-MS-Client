import { create } from "zustand";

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
