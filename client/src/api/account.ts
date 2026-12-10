import { api } from "./client";
import type { Session, User } from "../store/authStore";

export interface Config { googleClientId: string; freeMonthlyLimit: number; aiProvider: "gemini" | "anthropic" }

export const aiNotice = (config: Config | null) =>
  config?.aiProvider === "gemini"
    ? "Your resume is sent to Google's Gemini AI for analysis. On Google's free plan, Google may use what is sent to improve its products."
    : "Your resume is sent to Anthropic's Claude AI for analysis."
export interface Usage { used: number; limit: number }

export const fetchConfig = async () => (await api.get<Config>("/config")).data;

export const register = async (body: { name: string; email: string; password: string }) =>
  (await api.post<Session>("/auth/register", body)).data;
export const login = async (body: { email: string; password: string }) =>
  (await api.post<Session>("/auth/login", body)).data;
export const googleLogin = async (credential: string) =>
  (await api.post<Session>("/auth/google", { credential })).data;
export const logout = async () => { await api.post("/auth/logout"); };

export const fetchAccount = async () => (await api.get<{ user: User; usage: Usage }>("/account")).data;
export const updateName = async (name: string) => (await api.patch<{ user: User }>("/account", { name })).data;
export const changePassword = async (body: { currentPassword?: string; password: string }) =>
  (await api.post<Session>("/account/password", body)).data;
export const deleteAccount = async () => { await api.delete("/account"); };
