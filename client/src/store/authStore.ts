import { create } from "zustand";

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  hasPassword: boolean;
  hasGoogle: boolean;
}

export interface Session { accessToken: string; user: User }

interface AuthState {
  ready: boolean; // false until we know whether the visitor is signed in
  accessToken: string | null;
  user: User | null;
  setSession: (session: Session | null) => void;
  setUser: (user: User) => void;
}

// The access token lives only in memory; the refresh token is an httpOnly cookie.
export const useAuthStore = create<AuthState>((set) => ({
  ready: false,
  accessToken: null,
  user: null,
  setSession: (session) =>
    set({ ready: true, accessToken: session?.accessToken ?? null, user: session?.user ?? null }),
  setUser: (user) => set({ user }),
}));
