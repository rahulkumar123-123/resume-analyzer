import { create } from "zustand";
import { Resume } from "../api/resumes";

interface ResumeState {
  resumes: Resume[];
  setResumes: (resumes: Resume[]) => void;
  removeResume: (id: string) => void;
}

export const useResumeStore = create<ResumeState>((set) => ({
  resumes: [],
  setResumes: (resumes) => set({ resumes }),
  removeResume: (id) =>
    set((state) => ({ resumes: state.resumes.filter((r) => r.id !== id) })),
}));
