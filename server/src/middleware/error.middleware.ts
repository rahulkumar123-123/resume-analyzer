import { Request, Response, NextFunction } from "express";

// Catches errors thrown/passed to next() in any route and returns a clean JSON response
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  console.error(err);
  const status = err.status || 500;
  const message = err.message || "Internal server error";
  res.status(status).json({ error: message });
}
