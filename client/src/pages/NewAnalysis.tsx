import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeResume, createResume } from "../api/resumes";
import { errorMessage } from "../api/client";
import { aiNotice, fetchConfig } from "../api/account";
import { useAsync } from "../lib/useAsync";
import { pdfPreview } from "../lib/pdfToImage";
import Dropzone from "../components/Dropzone";
import Scanning from "../components/Scanning";
import { ErrorNote } from "../components/State";

export default function NewAnalysis() {
  const [form, setForm] = useState({ jobTitle: "", company: "", jobDesc: "" });
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<"" | "Uploading your resume…" | "Reading and scoring your resume…">("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { data: config } = useAsync(fetchConfig, []);

  const bind = (key: keyof typeof form) => ({
    value: form[key],
    className: "field",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [key]: e.target.value }),
  });

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!file) return setError("Attach your resume first.");
    setError("");
    try {
      setStatus("Uploading your resume…");
      const preview = file.name.toLowerCase().endsWith(".pdf") ? await pdfPreview(file) : null;
      const resume = await createResume({ ...form, file, preview });

      setStatus("Reading and scoring your resume…");
      try {
        await analyzeResume(resume.id);
        navigate(`/app/resumes/${resume.id}`);
      } catch (err) {
        // The upload is saved, so the report page offers a retry without uploading again.
        navigate(`/app/resumes/${resume.id}`, { state: { error: errorMessage(err) } });
      }
    } catch (err) {
      setError(errorMessage(err));
      setStatus("");
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-2xl flex-col gap-5">
      {status && <Scanning label={status} />}
      <h1 className="title">new analysis</h1>
      <Dropzone file={file} onFile={(f) => { setFile(f); setError(""); }} onReject={setError} />
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm text-muted">Job title
          <input {...bind("jobTitle")} required maxLength={120} placeholder="Frontend Engineer" />
        </label>
        <label className="text-sm text-muted">Company (optional)
          <input {...bind("company")} maxLength={120} />
        </label>
      </div>
      <label className="text-sm text-muted">Job description
        <textarea {...bind("jobDesc")} required minLength={30} maxLength={15000} rows={9}
          placeholder="Paste the full description, including requirements" />
      </label>
      <ErrorNote message={error} />
      <button className="btn-primary py-4 text-lg" disabled={Boolean(status)}>Analyze resume</button>
      <p className="text-sm text-muted">{config && aiNotice(config)}</p>
    </form>
  );
}
