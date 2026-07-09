import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Dropzone from "../components/Dropzone";
import Button from "../components/ui/Button";
import { pdfFileToImage } from "../lib/pdfToImage";
import { createResume, analyzeResume } from "../api/resumes";

export default function Upload() {
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "analyzing">("idle");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  async function handleFile(selected: File) {
    setFile(selected);
    const { dataUrl } = await pdfFileToImage(selected);
    setPreview(dataUrl);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return setError("Please attach a resume PDF");
    setError("");

    try {
      setStatus("uploading");
      const { base64 } = await pdfFileToImage(file);
      const resume = await createResume({ jobTitle, company, jobDesc, pdfFile: file, imageBase64: base64 });

      setStatus("analyzing");
      await analyzeResume(resume.id);

      navigate(`/resume/${resume.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || "Upload failed");
      setStatus("idle");
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Upload Resume</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          placeholder="Job title (e.g. Frontend Engineer)"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          required
          className="border rounded-lg px-3 py-2"
        />
        <input
          placeholder="Company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          required
          className="border rounded-lg px-3 py-2"
        />
        <textarea
          placeholder="Paste the job description here"
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          required
          rows={6}
          className="border rounded-lg px-3 py-2"
        />
        <Dropzone onFileAccepted={handleFile} fileName={file?.name} />
        {preview && (
          <img src={preview} alt="Resume preview" className="rounded-lg border max-h-64 object-contain" />
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <Button type="submit" disabled={status !== "idle"}>
          {status === "uploading" && "Uploading..."}
          {status === "analyzing" && "Analyzing with AI..."}
          {status === "idle" && "Upload & Analyze"}
        </Button>
      </form>
    </div>
  );
}
