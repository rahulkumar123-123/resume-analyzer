import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { aiNotice, fetchConfig } from "../api/account";
import { useAsync } from "../lib/useAsync";
import { useAuthStore } from "../store/authStore";
import { useReveal, useScrollProgress } from "../hooks/motion";
import LiveWord from "../components/LiveWord";
import Logo from "../components/Logo";
import Menu from "../components/Menu";

const WEAK = "Responsible for working on the company website.";
const STRONG = "Rebuilt the company website in React and TypeScript, cutting page load time by [X%].";

const features = [
  ["five scores", "ATS fit, tone, content, structure and skills match, each with its own tips."],
  ["missing words", "The terms from the job description that your resume has, and the ones it lacks."],
  ["better lines", "Weak bullet points quoted from your resume, rewritten for you to copy. No invented numbers."],
  ["every version", "A history of what you uploaded, for which job, and how it scored."],
  ["private files", "Only your account can open your uploads, and you can delete them at any time."],
];

const keywords = ["react", "rest apis", "unit testing", "typescript", "accessibility", "sql", "ci/cd", "teamwork", "python"];

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useReveal<HTMLDivElement>();
  return <div ref={ref} className={`reveal ${className}`}>{children}</div>;
}

/** Scrolling edits a weak line: strike it out, type the better one, name what is missing. */
function Demo() {
  const [ref, p] = useScrollProgress<HTMLElement>();
  const phase = (from: number, to: number) => Math.max(0, Math.min(1, (p - from) / (to - from)));
  const strike = phase(0.05, 0.3);
  const typed = STRONG.slice(0, Math.round(phase(0.3, 0.75) * STRONG.length));
  const missing = phase(0.78, 0.9);

  return (
    <section ref={ref} id="how" className="relative h-[280vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-center px-5 sm:px-10">
        <div className="mx-auto w-full max-w-5xl">
          <p className="text-muted">Keep scrolling to fix this line. It comes from a made-up resume.</p>
          <p className="mt-6 font-display text-3xl text-muted sm:text-5xl">
            <span style={{
              background: "linear-gradient(#EF5546,#EF5546) 0 58% / var(--s) 3px no-repeat",
              boxDecorationBreak: "clone", "--s": `${strike * 100}%`,
            } as React.CSSProperties}>{WEAK}</span>
          </p>
          <p className="mt-8 min-h-[7.5em] font-display text-3xl font-medium text-coral sm:min-h-[4em] sm:text-5xl" aria-label={STRONG}>
            <span aria-hidden>{typed}</span>
            {typed.length > 0 && typed.length < STRONG.length && <span aria-hidden className="animate-pulse">|</span>}
          </p>
          <p className="mt-8 text-xl" style={{ opacity: missing, transform: `translateY(${(1 - missing) * 20}px)` }}>
            Still missing for this job: <span className="text-amber">REST APIs, unit testing</span>
          </p>
        </div>
        <div className="absolute bottom-0 left-0 h-1 bg-coral" style={{ width: `${p * 100}%` }} />
      </div>
    </section>
  );
}

export default function Landing() {
  const signedIn = useAuthStore((s) => Boolean(s.accessToken));
  const { data: config } = useAsync(fetchConfig, []);
  const limit = config?.freeMonthlyLimit ?? 5;
  const start = signedIn ? "/app" : "/signup";

  return (
    <div>
      <section className="relative flex min-h-[100svh] flex-col">
        <header className="flex items-center justify-between px-5 py-5 sm:px-8">
          <Logo />
          <Menu items={[
            { label: "how it works", href: "#how" },
            { label: "pricing", href: "#pricing" },
            ...(signedIn
              ? [{ label: "dashboard", to: "/app" }]
              : [{ label: "sign in", to: "/login" }, { label: "create account", to: "/signup" }]),
          ]} />
        </header>

        <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
          <LiveWord word="resumind" className="text-[18.5vw] lg:text-[15rem]" />
          <p className="rise mt-8 max-w-xl text-xl text-muted" style={{ "--d": "700ms" } as React.CSSProperties}>
            See what your resume is missing for the job, before a recruiter does.
          </p>
          <a href="#how" className="rise link mt-6" style={{ "--d": "900ms" } as React.CSSProperties}>See it work</a>
        </div>

        <div className="rise flex flex-wrap items-center justify-end gap-3 p-5 sm:p-8" style={{ "--d": "1000ms" } as React.CSSProperties}>
          <span className="mr-auto text-sm text-muted">{limit} free analyses every month</span>
          {!signedIn && <Link to="/login" className="btn-secondary">Sign in</Link>}
          <Link to={start} className="btn-primary">{signedIn ? "Open dashboard" : "Check my resume"}</Link>
        </div>
      </section>

      <Demo />

      <div className="overflow-hidden bg-coral py-5 text-deep" aria-hidden>
        <div className="marquee flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex">
              {keywords.map((k) => <span key={k} className="px-8 font-display text-4xl font-semibold">{k}</span>)}
            </div>
          ))}
        </div>
      </div>

      <section className="py-24">
        {features.map(([title, text]) => (
          <Reveal key={title}>
            <div className="group grid gap-3 border-b border-line px-5 py-9 transition-colors duration-300 hover:bg-coral hover:text-deep sm:px-10 md:grid-cols-[1.4fr_1fr] md:items-center">
              <h2 className="text-5xl text-coral transition-all duration-300 group-hover:translate-x-3 group-hover:font-bold group-hover:text-deep sm:text-7xl">{title}</h2>
              <p className="text-lg text-muted group-hover:text-deep">{text}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section id="pricing" className="px-5 pb-24 sm:px-10">
        <Reveal><h2 className="title">pricing</h2></Reveal>
        <Reveal className="mt-10">
          <div className="grid items-center gap-5 border-t border-line py-10 md:grid-cols-[1fr_1.4fr_auto]">
            <p className="font-display text-6xl font-light">free</p>
            <p className="text-muted">{limit} analyses per month, with all five scores, keywords, rewrites and history.</p>
            <Link to={start} className="btn-primary">Start for free</Link>
          </div>
          <div className="grid items-center gap-5 border-y border-line py-10 md:grid-cols-[1fr_1.4fr_auto]">
            <p className="font-display text-6xl font-light text-muted">pro</p>
            <p className="text-muted">More analyses per month, for applying to many roles.</p>
            <button className="btn-quiet" disabled>Coming soon</button>
          </div>
        </Reveal>
      </section>

      <footer className="px-5 pb-8 sm:px-10">
        <Reveal><LiveWord word="resumind" className="text-[18.5vw] lg:text-[15rem]" /></Reveal>
        <p className="mt-6 text-sm text-muted">Scores are AI guidance, not a guarantee of an interview. {config && aiNotice(config)}</p>
      </footer>
    </div>
  );
}
