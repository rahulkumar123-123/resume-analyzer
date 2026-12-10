import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { env } from "../lib/env";
import { handle, HttpError } from "../lib/http";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt";

const email = z.string().trim().toLowerCase().email("Enter a valid email address.");
export const newPassword = z.string().min(8, "Use at least 8 characters.").max(72, "Use 72 characters or fewer.");

const registerSchema = z.object({ email, password: newPassword, name: z.string().trim().max(80).optional() });
const loginSchema = z.object({ email, password: z.string().min(1, "Enter your password.") });

const COOKIE = "refreshToken";
const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: env.isProd, path: "/api/auth" };

interface UserRow {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  passwordHash: string | null;
  googleId: string | null;
  tokenVersion: number;
}

export const publicUser = (u: UserRow) => ({
  id: u.id,
  email: u.email,
  name: u.name,
  avatarUrl: u.avatarUrl,
  hasPassword: Boolean(u.passwordHash),
  hasGoogle: Boolean(u.googleId),
});

export function startSession(res: Response, user: UserRow, status = 200) {
  res.cookie(COOKIE, signRefreshToken(user.id, user.tokenVersion), { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.status(status).json({ accessToken: signAccessToken(user.id), user: publicUser(user) });
}

export const register = handle(async (req, res) => {
  const data = registerSchema.parse(req.body);
  if (await prisma.user.findUnique({ where: { email: data.email } })) {
    throw new HttpError(409, "An account with this email already exists. Sign in instead.");
  }
  const user = await prisma.user.create({
    data: { email: data.email, name: data.name || null, passwordHash: await bcrypt.hash(data.password, 12) },
  });
  startSession(res, user, 201);
});

export const login = handle(async (req, res) => {
  const data = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user?.passwordHash || !(await bcrypt.compare(data.password, user.passwordHash))) {
    throw new HttpError(401, "Wrong email or password. If you signed up with Google, use that button.");
  }
  startSession(res, user);
});

const googleClient = new OAuth2Client();

export const google = handle(async (req, res) => {
  if (!env.googleClientId) throw new HttpError(503, "Google sign-in is not set up yet.");
  const { credential } = z.object({ credential: z.string().min(1) }).parse(req.body);

  let profile;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: env.googleClientId });
    profile = ticket.getPayload();
  } catch {
    throw new HttpError(401, "Google sign-in failed. Please try again.");
  }
  if (!profile?.email || !profile.email_verified) {
    throw new HttpError(401, "Your Google account email is not verified.");
  }

  const address = profile.email.toLowerCase();
  const details = { googleId: profile.sub, avatarUrl: profile.picture ?? null };

  let user = await prisma.user.findUnique({ where: { googleId: profile.sub } });
  if (!user) {
    const existing = await prisma.user.findUnique({ where: { email: address } });
    if (existing) {
      // Password sign-up does not verify email ownership, so whoever set that password
      // may not own this address. Google proves ownership: drop the password and old sessions.
      user = await prisma.user.update({
        where: { id: existing.id },
        data: { ...details, name: existing.name || profile.name, passwordHash: null, tokenVersion: { increment: 1 } },
      });
    } else {
      user = await prisma.user.create({ data: { ...details, email: address, name: profile.name ?? null } });
    }
  }
  startSession(res, user);
});

export const refresh = handle(async (req: Request, res: Response) => {
  const token = req.cookies?.[COOKIE];
  // No cookie is the normal state for a visitor, so it is not an error.
  if (!token) return res.status(204).send();
  try {
    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (user && user.tokenVersion === payload.tokenVersion) {
      return res.json({ accessToken: signAccessToken(user.id), user: publicUser(user) });
    }
  } catch {
    // fall through to clearing the cookie
  }
  res.clearCookie(COOKIE, cookieOptions);
  res.status(204).send();
});

export const logout = handle(async (_req, res) => {
  res.clearCookie(COOKIE, cookieOptions);
  res.status(204).send();
});
