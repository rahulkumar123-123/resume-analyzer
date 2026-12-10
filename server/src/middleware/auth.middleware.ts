import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../lib/jwt";

export interface AuthRequest extends Request {
  userId?: string;
}

export function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Please sign in to continue." });
  }
  try {
    req.userId = verifyAccessToken(header.slice(7)).userId;
    next();
  } catch {
    res.status(401).json({ error: "Your session expired. Please sign in again." });
  }
}

export const userId = (req: Request) => (req as AuthRequest).userId!;
