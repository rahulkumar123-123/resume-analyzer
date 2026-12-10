import { useState } from "react";
import { Link } from "react-router-dom";
import { deleteResume, fetchResumes, Resume } from "../api/resumes";
import { errorMessage } from "../api/client";
import { useAsync } from "../lib/useAsync";
import ResumeList from "../components/ResumeList";
import { ErrorNote, Loading } from "../components/State";

export default function History() {
  const { data, setData, error, reload } = useAsync(fetchResumes, []);
  const [query, setQuery] = useState("");
  const [actionError, setActionError] = useState("");

  async function remove(resume: Resume) {
    if (!window.confirm(`Delete the ${resume.jobTitle} analysis and its file? This cannot be undone.`)) return;
    try {
      await deleteResume(resume.id);
      setData((list) => list?.filter((r) => r.id !== resume.id) ?? null);
    } catch (err) {
      setActionError(errorMessage(err));
    }
  }

  if (error) return <ErrorNote message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const q = query.trim().toLowerCase();
  const shown = data.filter((r) => `${r.jobTitle} ${r.company} ${r.fileName}`.toLowerCase().includes(q));

  return (
    <div className="space-y-5">
      <h1 className="title">history</h1>
      {data.length > 0 && (
        <input className="field max-w-sm" type="search" aria-label="Search history"
          placeholder="Search by job, company or file" value={query} onChange={(e) => setQuery(e.target.value)} />
      )}
      <ErrorNote message={actionError} />
      {shown.length ? (
        <ResumeList resumes={shown} onDelete={remove} />
      ) : (
        <p className="text-muted">
          {data.length ? "Nothing matches that search." : <>No analyses yet. <Link className="link" to="/app/new">Check a resume</Link></>}
        </p>
      )}
    </div>
  );
}
