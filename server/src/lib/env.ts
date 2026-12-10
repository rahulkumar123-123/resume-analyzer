function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See server/.env.example.`);
  return value;
}

export const env = {
  port: Number(process.env.PORT) || 4000,
  isProd: process.env.NODE_ENV === "production",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  trustProxy: Number(process.env.TRUST_PROXY ?? 1),
  accessSecret: required("JWT_ACCESS_SECRET"),
  refreshSecret: required("JWT_REFRESH_SECRET"),
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  // "gemini" (free tier, no card) or "anthropic" (Claude, paid). Defaults to Gemini when its key is set.
  aiProvider: (process.env.AI_PROVIDER || (process.env.GEMINI_API_KEY ? "gemini" : "anthropic")) as "gemini" | "anthropic",
  anthropicModel: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-flash-latest",
  geminiBaseUrl: process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com",
  freeMonthlyLimit: Number(process.env.FREE_MONTHLY_LIMIT) || 5,
  r2: {
    accountId: process.env.R2_ACCOUNT_ID || "",
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
    bucket: process.env.R2_BUCKET || "",
  },
};
