import { Link } from "react-router-dom";
import type { Resume } from "../api/resumes";
import { tone } from "./Score";

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export default function ResumeList({ resumes, onDelete }: { resumes: Resume[]; onDelete?: (r: Resume) => void }) {
  return (
    <ul className="border-t border-line">
      {resumes.map((r, i) => (
        <li key={r.id} className="rise group flex items-center gap-4 border-b border-line transition-colors duration-300 hover:bg-raise"
          style={{ "--d": `${Math.min(i, 8) * 60}ms` } as React.CSSProperties}>
          <Link to={`/app/resumes/${r.id}`} className="flex min-w-0 flex-1 items-center gap-5 py-4">
            <span className={`w-20 shrink-0 text-right font-display text-5xl font-light tabular-nums ${r.analysis ? tone(r.analysis.overallScore).text : "text-line"}`}>
              {r.analysis ? r.analysis.overallScore : "?"}
            </span>
            <span className="min-w-0 transition-transform duration-300 group-hover:translate-x-2">
              <span className="block truncate font-display text-xl font-semibold group-hover:text-coral">
                {r.jobTitle}{r.company && ` at ${r.company}`}
              </span>
              <span className="block truncate text-sm text-muted">
                {r.analysis ? tone(r.analysis.overallScore).label : "Not analyzed"}, {r.fileName}, {formatDate(r.createdAt)}
              </span>
            </span>
          </Link>
          {onDelete && (
            <button className="mr-2 text-sm font-semibold text-muted hover:text-coral" onClick={() => onDelete(r)}>Delete</button>
          )}
        </li>
      ))}
    </ul>
  );
}
