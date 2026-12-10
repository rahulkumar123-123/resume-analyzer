import { Router } from "express";
import rateLimit from "express-rate-limit";
import { register, login, google, refresh, logout } from "../controllers/auth.controller";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many attempts. Try again in a few minutes." },
});

const router = Router();

router.post("/register", limiter, register);
router.post("/login", limiter, login);
router.post("/google", limiter, google);
router.post("/refresh", refresh);
router.post("/logout", logout);

export default router;
