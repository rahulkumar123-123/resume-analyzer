import { Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { analyzeResume } from "../services/ai.service";
import { AuthRequest } from "../middleware/auth.middleware";

// POST /api/resumes/:id/analyze - runs (or re-runs) AI analysis on a stored resume
export async function runAnalysis(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!resume) return res.status(404).json({ error: "Resume not found" });

    // Fetch the stored thumbnail and re-encode as base64 for the AI call
    const imageRes = await fetch(resume.imageUrl);
    const arrayBuffer = await imageRes.arrayBuffer();
    const imageBase64 = Buffer.from(arrayBuffer).toString("base64");

    const result = await analyzeResume(imageBase64, resume.jobTitle, resume.company, resume.jobDesc);

    const analysis = await prisma.analysis.upsert({
      where: { resumeId: resume.id },
      create: {
        resumeId: resume.id,
        overallScore: result.overallScore,
        atsScore: result.atsScore,
        toneScore: result.toneScore,
        contentScore: result.contentScore,
        structureScore: result.structureScore,
        skillsScore: result.skillsScore,
        feedbackJson: result.feedback,
      },
      update: {
        overallScore: result.overallScore,
        atsScore: result.atsScore,
        toneScore: result.toneScore,
        contentScore: result.contentScore,
        structureScore: result.structureScore,
        skillsScore: result.skillsScore,
        feedbackJson: result.feedback,
      },
    });

    res.json(analysis);
  } catch (err) {
    next(err);
  }
}
