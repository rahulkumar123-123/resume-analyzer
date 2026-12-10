import { api } from "./client";

export interface Analysis {
  overallScore: number;
  atsScore: number;
  toneScore: number;
  contentScore: number;
  structureScore: number;
  skillsScore: number;
  feedbackJson: {
    summary: string;
    strengths: string[];
    matchedKeywords: string[];
    missingKeywords: string[];
    rewrites: { original: string; improved: string; reason: string }[];
    ats: { tips: string[] };
    tone: { tips: string[] };
    content: { tips: string[] };
    structure: { tips: string[] };
    skills: { tips: string[] };
  };
  createdAt: string;
}

export interface Resume {
  id: string;
  jobTitle: string;
  company: string;
  jobDesc: string;
  fileName: string;
  createdAt: string;
  hasPreview: boolean;
  analysis?: Analysis | null;
}

export const fetchResumes = async () => (await api.get<Resume[]>("/resumes")).data;
export const fetchResume = async (id: string) => (await api.get<Resume>(`/resumes/${id}`)).data;
export const analyzeResume = async (id: string) => (await api.post<Analysis>(`/resumes/${id}/analyze`)).data;
export const deleteResume = async (id: string) => { await api.delete(`/resumes/${id}`); };
export const fetchPreview = async (id: string) =>
  (await api.get<Blob>(`/resumes/${id}/preview`, { responseType: "blob" })).data;

export async function downloadResume(resume: Resume) {
  const { data } = await api.get<Blob>(`/resumes/${resume.id}/file`, { responseType: "blob" });
  const url = URL.createObjectURL(data);
  const link = Object.assign(document.createElement("a"), { href: url, download: resume.fileName });
  link.click();
  URL.revokeObjectURL(url);
}

export async function createResume(params: {
  jobTitle: string;
  company: string;
  jobDesc: string;
  file: File;
  preview: Blob | null;
}) {
  const form = new FormData();
  form.append("jobTitle", params.jobTitle);
  form.append("company", params.company);
  form.append("jobDesc", params.jobDesc);
  form.append("file", params.file);
  if (params.preview) form.append("preview", params.preview, "preview.png");
  return (await api.post<Resume>("/resumes", form)).data;
}
