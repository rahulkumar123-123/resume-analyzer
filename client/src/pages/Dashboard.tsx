import { Link } from "react-router-dom";
import { fetchAccount } from "../api/account";
import { fetchResumes } from "../api/resumes";
import { useAsync } from "../lib/useAsync";
import { useAuthStore } from "../store/authStore";
import ResumeList from "../components/ResumeList";
import { ErrorNote, Loading } from "../components/State";

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const { data, error, reload } = useAsync(
    () => Promise.all([fetchResumes(), fetchAccount()]).then(([resumes, account]) => ({ resumes, ...account })), []);

  if (error) return <ErrorNote message={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const scores = data.resumes.flatMap((r) => (r.analysis ? [r.analysis.overallScore] : []));
  const left = data.usage.limit - data.usage.used;
  const stats = [
    ["Resumes checked", String(scores.length)],
    ["Best score", scores.length ? String(Math.max(...scores)) : "0"],
    ["Average score", scores.length ? String(Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)) : "0"],
  ];

  return (
    <div className="space-y-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <h1 className="title">hello{user?.name ? ` ${user.name.split(" ")[0]}` : ""}</h1>
        <Link to="/app/new" className="btn-primary">New analysis</Link>
      </div>

      <dl className="grid grid-cols-2 gap-8 sm:grid-cols-4">
        {[...stats, ["Free analyses left", `${left}/${data.usage.limit}`]].map(([label, value], i) => (
          <div key={label} className="rise border-t border-line pt-3" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-display text-6xl font-light text-coral">{value}</dd>
          </div>
        ))}
      </dl>

      {data.resumes.length ? (
        <section>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-2xl">recent</h2>
            <Link to="/app/resumes" className="link">See all</Link>
          </div>
          <ResumeList resumes={data.resumes.slice(0, 5)} />
        </section>
      ) : (
        <div className="border border-dashed border-line px-6 py-16 text-center">
          <h2 className="text-4xl text-coral">check your first resume</h2>
          <p className="mx-auto mt-3 max-w-md text-muted">Have your resume file and a job description ready. You will get scores, missing keywords and rewrites.</p>
          <Link to="/app/new" className="btn-primary mt-6">Upload resume</Link>
        </div>
      )}
    </div>
  );
}
