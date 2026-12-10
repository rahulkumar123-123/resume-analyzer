/** Shown while the AI works. It makes no claim about progress, which we cannot measure. */
export default function Scanning({ label }: { label: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8 bg-night/95" role="status">
      <div className="relative h-72 w-52 border border-line p-5" aria-hidden>
        {[80, 55, 95, 70, 90, 40, 85, 65, 75].map((w, i) => (
          <span key={i} className="mb-4 block h-1.5 animate-pulse bg-line" style={{ width: `${w}%`, animationDelay: `${i * 140}ms` }} />
        ))}
        <span className="scan absolute -left-3 -right-3 h-0.5 bg-coral shadow-[0_0_24px_4px_rgba(239,85,70,.6)]" />
      </div>
      <p className="font-display text-3xl text-coral">{label}</p>
      <p className="text-sm text-muted">Keep this page open.</p>
    </div>
  );
}
