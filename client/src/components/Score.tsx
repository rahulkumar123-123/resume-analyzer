import { useCountUp } from "../hooks/motion";

// Colour is always paired with a word or a number, never the only signal.
export function tone(score: number) {
  if (score >= 75) return { label: "Strong", text: "text-paper", bar: "bg-paper" };
  if (score >= 50) return { label: "Needs work", text: "text-amber", bar: "bg-amber" };
  return { label: "Weak", text: "text-coral", bar: "bg-coral" };
}

export function BigScore({ score }: { score: number }) {
  const shown = useCountUp(score);
  return (
    <p className={`font-display text-[9rem] font-light leading-[.85] tabular-nums sm:text-[13rem] ${tone(score).text}`}
      aria-label={`Score ${score} out of 100`}>
      {shown}
    </p>
  );
}

export function ScoreBar({ label, score, index = 0 }: { label: string; score: number; index?: number }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr_2.5rem] items-center gap-4">
      <span className="text-muted">{label}</span>
      <span className="h-1 bg-line">
        <span className="block h-full" style={{ width: `${score}%` }}>
          <span className={`grow block h-full ${tone(score).bar}`} style={{ "--d": `${index * 110}ms` } as React.CSSProperties} />
        </span>
      </span>
      <span className="text-right font-display text-xl font-semibold tabular-nums">{score}</span>
    </div>
  );
}
