import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.middleware";
import {
  createResume, listResumes, getResume, getPreview, getFile, runAnalysis, deleteResume,
} from "../controllers/resume.controller";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 2 } });
const router = Router();

router.use(requireAuth);

router.get("/", listResumes);
router.post("/", upload.fields([{ name: "file", maxCount: 1 }, { name: "preview", maxCount: 1 }]), createResume);
router.get("/:id", getResume);
router.get("/:id/preview", getPreview);
router.get("/:id/file", getFile);
router.post("/:id/analyze", runAnalysis);
router.delete("/:id", deleteResume);

export default router;
