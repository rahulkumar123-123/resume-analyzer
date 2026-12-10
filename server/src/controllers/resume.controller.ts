import { z } from "zod";
import { prisma } from "../lib/prisma";
import { handle, HttpError } from "../lib/http";
import { userId } from "../middleware/auth.middleware";
import { uploadFile, downloadFile, deleteFile } from "../services/storage.service";
import { analyzeResume, PDF_TYPE, DOCX_TYPE } from "../services/ai.service";
import { reserveAnalysis } from "../services/usage.service";

const createSchema = z.object({
  jobTitle: z.string().trim().min(1, "Enter the job title.").max(120),
  company: z.string().trim().max(120).default(""),
  jobDesc: z.string().trim().min(30, "Paste a longer job description (at least 30 characters).").max(15000),
});

// Check the file's first bytes: the type the browser reports can be wrong or faked.
function detectType(buffer: Buffer, name: string) {
  if (buffer.subarray(0, 5).toString() === "%PDF-") return PDF_TYPE;
  if (buffer.subarray(0, 2).toString() === "PK" && name.toLowerCase().endsWith(".docx")) return DOCX_TYPE;
  return null;
}

const isPng = (b: Buffer) => b.subarray(0, 4).toString("hex") === "89504e47";

async function ownedResume(id: string, owner: string) {
  const resume = await prisma.resume.findFirst({ where: { id, userId: owner }, include: { analysis: true } });
  if (!resume) throw new HttpError(404, "Resume not found.");
  return resume;
}

// Storage keys are internal, so they are left out of API responses.
function publicResume<T extends { fileKey: string; imageKey: string | null }>(resume: T) {
  const { fileKey: _fileKey, imageKey, ...rest } = resume;
  return { ...rest, hasPreview: Boolean(imageKey) };
}

export const createResume = handle(async (req, res) => {
  const data = createSchema.parse(req.body);
  const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
  const file = files.file?.[0];
  const preview = files.preview?.[0];

  if (!file) throw new HttpError(400, "Attach your resume.");
  const mimeType = detectType(file.buffer, file.originalname);
  if (!mimeType) throw new HttpError(400, "Upload a PDF or Word (.docx) file.");
  if (preview && !isPng(preview.buffer)) throw new HttpError(400, "The preview image is not valid.");

  const fileKey = await uploadFile(file.buffer, mimeType, "resumes");
  const imageKey = preview ? await uploadFile(preview.buffer, "image/png", "images") : null;

  const resume = await prisma.resume.create({
    data: { ...data, userId: userId(req), fileName: file.originalname.slice(0, 200), mimeType, fileKey, imageKey },
  });
  res.status(201).json(publicResume(resume));
});

export const listResumes = handle(async (req, res) => {
  const resumes = await prisma.resume.findMany({
    where: { userId: userId(req) },
    include: { analysis: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(resumes.map(publicResume));
});

export const getResume = handle(async (req, res) => {
  res.json(publicResume(await ownedResume(req.params.id as string, userId(req))));
});

export const getPreview = handle(async (req, res) => {
  const resume = await ownedResume(req.params.id as string, userId(req));
  if (!resume.imageKey) throw new HttpError(404, "No preview for this resume.");
  res.type("image/png").set("Cache-Control", "private, max-age=3600").send(await downloadFile(resume.imageKey));
});

export const getFile = handle(async (req, res) => {
  const resume = await ownedResume(req.params.id as string, userId(req));
  res.attachment(resume.fileName).type(resume.mimeType).send(await downloadFile(resume.fileKey));
});

export const runAnalysis = handle(async (req, res) => {
  const owner = userId(req);
  const resume = await ownedResume(req.params.id as string, owner);
  const release = await reserveAnalysis(owner);

  try {
    const result = await analyzeResume({
      file: await downloadFile(resume.fileKey),
      mimeType: resume.mimeType,
      jobTitle: resume.jobTitle,
      company: resume.company,
      jobDesc: resume.jobDesc,
    });
    const { feedback, ...scores } = result;
    const values = { ...scores, feedbackJson: feedback };
    const analysis = await prisma.analysis.upsert({
      where: { resumeId: resume.id },
      create: { resumeId: resume.id, ...values },
      update: values,
    });
    res.json(analysis);
  } catch (err) {
    await release(); // a failed run does not count against the limit
    throw err;
  }
});

export const deleteResume = handle(async (req, res) => {
  const resume = await ownedResume(req.params.id as string, userId(req));
  await prisma.resume.delete({ where: { id: resume.id } });
  await deleteFile(resume.fileKey);
  if (resume.imageKey) await deleteFile(resume.imageKey);
  res.status(204).send();
});
