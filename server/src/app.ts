import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import accountRoutes from "./routes/account.routes";
import resumeRoutes from "./routes/resume.routes";
import { errorHandler } from "./middleware/error.middleware";
import { env } from "./lib/env";

const app = express();

app.set("trust proxy", env.trustProxy);
app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
// Public settings the web app needs. The Google client ID is not a secret.
app.get("/api/config", (_req, res) =>
  res.json({ googleClientId: env.googleClientId, freeMonthlyLimit: env.freeMonthlyLimit, aiProvider: env.aiProvider })
);

app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/resumes", resumeRoutes);

app.use(errorHandler);

export default app;
