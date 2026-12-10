import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Analysis, analyzeResume, deleteResume, downloadResume, fetchPreview, fetchResume } from "../api/resumes";
import { errorMessage } from "../api/client";
import { useAsync } from "../lib/useAsync";
import { BigScore, ScoreBar, tone } from "../components/Score";
import { formatDate } from "../components/ResumeList";
import { ErrorNote, Loading } from "../components/State";
import Scanning from "../components/Scanning";

const TABS = ["Overview", "Keywords", "Rewrites", "Tips"] as const;
const CATEGORIES = [
  ["ats", "ATS fit", "atsScore"],
  ["tone", "Tone", "toneScore"],
  ["content", "Content", "contentScore"],
  ["structure", "Structure", "structureScore"],
  ["skills", "Skills match", "skillsScore"],
] as const;

function Preview({ id }: { id: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    let objectUrl = "";
    let active = true;
    fetchPreview(id)
      .then((blob) => { if (active) setUrl((objectUrl = URL.createObjectURL(blob))); })
      .catch(() => undefined);
    return () => { active = false; URL.revokeObjectURL(objectUrl); };
  }, [id]);
  return url ? <img src={url} alt="First page of your resume" className="w-full sticky top-6 shadow-2xl shadow-black/50" /> : null;
}

function Keywords({ title, words, className, empty }: { title: string; words: string[]; className: string; empty: string }) {
  return (
    <section>
      <h2 className="text-2xl">{title} ({words.length})</h2>
      {words.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {words.map((w, i) => <li key={w} className={`rise px-3 py-1.5 font-display text-lg font-semibold ${className}`} style={{ "--d": `${i * 55}ms` } as React.CSSProperties}>{w}</li>)}
        </ul>
      ) : <p className="mt-2 text-muted">{empty}</p>}
    </section>
  );
}

function Results({ analysis }: { analysis: Analysis }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const [copied, setCopied] = useState(-1);
  const f = analysis.feedbackJson;

  async function copy(text: string, i: number) {
    await navigator.clipboard.writeText(text).then(() => setCopied(i)).catch(() => undefined);
  }

  return (
    <div className="min-w-0">
      <div className="no-print flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`-mb-px border-b-2 shrink-0 px-3 py-2 font-display text-lg font-semibold transition-colors ${tab === t ? "border-coral text-coral" : "border-transparent text-muted hover:text-paper"}`}>
            {t}
          </button>
        ))}
      </div>

      <div key={tab} className="rise pt-8" role="tabpanel">
        {tab === "Overview" && (
          <div className="space-y-10">
            <div>
              <BigScore score={analysis.overallScore} />
              <p className={`mt-3 font-display text-3xl ${tone(analysis.overallScore).text}`}>{tone(analysis.overallScore).label}</p>
              <p className="mt-2 max-w-xl text-lg text-muted">{f.summary}</p>
            </div>
            <div className="space-y-4">
              {CATEGORIES.map(([key, label, score], i) => <ScoreBar key={key} index={i} label={label} score={analysis[score]} />)}
            </div>
            <section>
              <h2 className="text-2xl">what is working</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 marker:text-coral">{f.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </section>
          </div>
        )}

        {tab === "Keywords" && (
          <div className="space-y-8">
            <Keywords title="Missing from your resume" words={f.missingKeywords} className="border border-coral text-coral" empty="No important keywords are missing." />
            <Keywords title="Already there" words={f.matchedKeywords} className="bg-coral text-deep" empty="No keywords from the job description were found." />
            <p className="text-muted">Only add a keyword if you can honestly back it up in an interview.</p>
          </div>
        )}

        {tab === "Rewrites" && (
          <ul className="space-y-4">
            {f.rewrites.map((r, i) => (
              <li key={i} className="rise border-t border-line pt-5" style={{ "--d": `${i * 100}ms` } as React.CSSProperties}>
                <p className="text-muted line-through decoration-coral">{r.original}</p>
                <p className="mt-3 font-display text-2xl font-medium text-coral">{r.improved}</p>
                <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                  <p className="max-w-md text-sm text-muted">{r.reason}</p>
                  <button className="btn-quiet no-print py-1.5 text-sm" onClick={() => copy(r.improved, i)}>
                    {copied === i ? "Copied" : "Copy line"}
                  </button>
                </div>
              </li>
            ))}
            {!f.rewrites.length && <p className="text-muted">No lines need rewriting.</p>}
          </ul>
        )}

        {tab === "Tips" && (
          <div className="divide-y divide-line border-y border-line">
            {CATEGORIES.map(([key, label, score]) => (
              <details key={key} open className="py-4">
                <summary className="cursor-pointer font-semibold">
                  {label} <span className={tone(analysis[score]).text}>{analysis[score]}</span>
                </summary>
                <ul className="mt-2 list-disc space-y-1 pl-5">{f[key].tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Report() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const initialError = (useLocation().state as { error?: string } | null)?.error || "";
  const { data: resume, error, reload } = useAsync(() => fetchResume(id), [id]);
  const [actionError, setActionError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function act(action: () => Promise<unknown>) {
    setActionError("");
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (error) return <ErrorNote message={error} onRetry={reload} />;
  if (!resume) return <Loading />;

  const run = () => act(async () => { await analyzeResume(resume.id); await reload(); });
  const remove = () => {
    if (!window.confirm("Delete this analysis and its file? This cannot be undone.")) return;
    void act(async () => { await deleteResume(resume.id); navigate("/app/resumes"); });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl text-coral sm:text-5xl">{resume.jobTitle}{resume.company && ` at ${resume.company}`}</h1>
        <p className="text-muted">{resume.fileName}, uploaded {formatDate(resume.createdAt)}</p>
        <div className="no-print mt-4 flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={() => act(() => downloadResume(resume))}>Download resume</button>
          {resume.analysis && <button className="btn-secondary" onClick={() => window.print()}>Print this tab</button>}
          {resume.analysis && <button className="btn-secondary" onClick={run} disabled={busy}>{busy ? "Working…" : "Analyze again"}</button>}
          <button className="btn-quiet" onClick={remove} disabled={busy}>Delete</button>
        </div>
      </div>
      <ErrorNote message={actionError} />
      {busy && !resume.analysis && <Scanning label="Reading and scoring your resume…" />}

      <div className={resume.hasPreview ? "grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14" : ""}>
        {resume.analysis ? (
          <Results analysis={resume.analysis} />
        ) : (
          <div className="h-fit border border-line p-8 text-center">
            <h2 className="text-3xl text-coral">Not analyzed yet</h2>
            <p className="mt-1 text-muted">Your file is saved. Run the analysis when you are ready.</p>
            <button className="btn-primary mt-5" onClick={run} disabled={busy}>{busy ? "Analyzing…" : "Analyze resume"}</button>
          </div>
        )}
        {resume.hasPreview && <div className="no-print"><Preview id={resume.id} /></div>}
      </div>
    </div>
  );
}
