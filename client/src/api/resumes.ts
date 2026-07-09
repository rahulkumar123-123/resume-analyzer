import { api } from "./client";

export interface Resume {
  id: string;
  jobTitle: string;
  company: string;
  jobDesc: string;
  pdfUrl: string;
  imageUrl: string;
  createdAt: string;
  analysis?: Analysis | null;
}

export interface Analysis {
  id: string;
  overallScore: number;
  atsScore: number;
  toneScore: number;
  contentScore: number;
  structureScore: number;
  skillsScore: number;
  feedbackJson: {
    ats: { tips: string[] };
    tone: { tips: string[] };
    content: { tips: string[] };
    structure: { tips: string[] };
    skills: { tips: string[] };
  };
}

export async function fetchResumes(): Promise<Resume[]> {
  const { data } = await api.get("/resumes");
  return data;
}

export async function fetchResume(id: string): Promise<Resume> {
  const { data } = await api.get(`/resumes/${id}`);
  return data;
}

export async function createResume(params: {
  jobTitle: string;
  company: string;
  jobDesc: string;
  pdfFile: File;
  imageBase64: string;
}): Promise<Resume> {
  const form = new FormData();
  form.append("jobTitle", params.jobTitle);
  form.append("company", params.company);
  form.append("jobDesc", params.jobDesc);
  form.append("pdf", params.pdfFile);
  form.append("imageBase64", params.imageBase64);

  const { data } = await api.post("/resumes", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function analyzeResume(id: string): Promise<Analysis> {
  const { data } = await api.post(`/resumes/${id}/analyze`);
  return data;
}

export async function deleteResume(id: string): Promise<void> {
  await api.delete(`/resumes/${id}`);
}
