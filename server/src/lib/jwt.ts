import jwt from "jsonwebtoken";
import { env } from "./env";

export interface AccessPayload {
  userId: string;
}

export interface RefreshPayload {
  userId: string;
  tokenVersion: number;
}

export function signAccessToken(userId: string) {
  return jwt.sign({ userId }, env.accessSecret, { expiresIn: "15m" });
}

export function signRefreshToken(userId: string, tokenVersion: number) {
  return jwt.sign({ userId, tokenVersion }, env.refreshSecret, { expiresIn: "7d" });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, env.accessSecret, { algorithms: ["HS256"] }) as AccessPayload;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, env.refreshSecret, { algorithms: ["HS256"] }) as RefreshPayload;
}
