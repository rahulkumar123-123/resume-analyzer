import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { HttpError } from "../lib/http";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: err.issues[0]?.message || "Invalid request" });
  }
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "Files must be 5 MB or smaller." : "Upload failed.";
    return res.status(400).json({ error: message });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  // Never send internal error details to the browser.
  console.error(err);
  res.status(500).json({ error: "Something went wrong on our side. Please try again." });
}
