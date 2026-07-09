import { Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { uploadFile, deleteFile } from "../services/storage.service";
import { analyzeResume } from "../services/ai.service";
import { AuthRequest } from "../middleware/auth.middleware";

const createResumeSchema = z.object({
  jobTitle: z.string().min(1),
  company: z.string().min(1),
  jobDesc: z.string().min(1),
});

// POST /api/resumes  (multipart: pdf file + jobTitle, company, jobDesc; also expects a base64 PNG thumbnail field "imageBase64")
export async function createResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { jobTitle, company, jobDesc } = createResumeSchema.parse(req.body);
    const pdfFile = req.file;
    const imageBase64 = req.body.imageBase64 as string | undefined;

    if (!pdfFile) return res.status(400).json({ error: "PDF file is required" });
    if (!imageBase64) return res.status(400).json({ error: "imageBase64 thumbnail is required" });

    const { key: pdfKey, url: pdfUrl } = await uploadFile(pdfFile.buffer, "application/pdf", "pdfs");

    const imageBuffer = Buffer.from(imageBase64.replace(/^data:image\/\w+;base64,/, ""), "base64");
    const { key: imageKey, url: imageUrl } = await uploadFile(imageBuffer, "image/png", "images");

    const resume = await prisma.resume.create({
      data: {
        userId: req.userId!,
        jobTitle,
        company,
        jobDesc,
        pdfKey,
        pdfUrl,
        imageKey,
        imageUrl,
      },
    });

    res.status(201).json(resume);
  } catch (err) {
    next(err);
  }
}

// GET /api/resumes  - list all resumes for the authenticated user
export async function listResumes(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.userId },
      include: { analysis: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(resumes);
  } catch (err) {
    next(err);
  }
}

// GET /api/resumes/:id - single resume + analysis, scoped to the owner
export async function getResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: { analysis: true },
    });
    if (!resume) return res.status(404).json({ error: "Resume not found" });
    res.json(resume);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/resumes/:id
export async function deleteResume(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!resume) return res.status(404).json({ error: "Resume not found" });

    await deleteFile(resume.pdfKey);
    await deleteFile(resume.imageKey);
    await prisma.resume.delete({ where: { id: resume.id } });

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
