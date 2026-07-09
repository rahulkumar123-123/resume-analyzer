import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.middleware";
import { createResume, listResumes, getResume, deleteResume } from "../controllers/resume.controller";
import { runAnalysis } from "../controllers/analysis.controller";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
const router = Router();

router.use(requireAuth);

router.get("/", listResumes);
router.get("/:id", getResume);
router.post("/", upload.single("pdf"), createResume);
router.delete("/:id", deleteResume);
router.post("/:id/analyze", runAnalysis);

export default router;
