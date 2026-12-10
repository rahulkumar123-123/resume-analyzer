import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { getAccount, updateProfile, changePassword, deleteAccount } from "../controllers/account.controller";

const router = Router();

router.use(requireAuth);
router.get("/", getAccount);
router.patch("/", updateProfile);
router.post("/password", changePassword);
router.delete("/", deleteAccount);

export default router;
