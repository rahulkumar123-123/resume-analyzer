import axios from "axios";
import { useAuthStore, Session } from "../store/authStore";

// Same-origin "/api" (Vite proxy in development, Vercel rewrite in production)
// keeps the login cookie first-party, so browsers do not block it.
export const API_URL = import.meta.env.VITE_API_URL || "/api";

export const api = axios.create({ baseURL: API_URL, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<Session | null> | null = null;

/** Restores the session from the refresh cookie. Parallel callers share one request. */
export function refreshSession() {
  refreshing ??= axios
    .post(`${API_URL}/auth/refresh`, {}, { withCredentials: true })
    .then(({ status, data }) => {
      const session = status === 200 ? (data as Session) : null;
      useAuthStore.getState().setSession(session);
      return session;
    })
    .catch(() => {
      useAuthStore.getState().setSession(null);
      return null;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    // Auth endpoints return 401 for wrong credentials, which a refresh cannot fix.
    if (error.response?.status === 401 && !original._retry && !original.url?.startsWith("/auth/")) {
      original._retry = true;
      if (await refreshSession()) return api(original);
    }
    return Promise.reject(error);
  }
);

export function errorMessage(err: unknown) {
  if (axios.isAxiosError(err)) {
    return err.response?.data?.error || "Could not reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
