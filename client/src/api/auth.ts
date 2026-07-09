import { api } from "./client";

export async function registerUser(email: string, password: string) {
  const { data } = await api.post("/auth/register", { email, password });
  return data;
}

export async function loginUser(email: string, password: string) {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
}

export async function logoutUser() {
  await api.post("/auth/logout");
}
