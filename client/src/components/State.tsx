export function Loading() {
  return (
    <p className="py-20 text-center font-display text-4xl text-coral" role="status" aria-label="Loading">
      {[..."loading"].map((c, i) => (
        <span key={i} aria-hidden className="inline-block animate-pulse" style={{ animationDelay: `${i * 110}ms` }}>{c}</span>
      ))}
    </p>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  if (!message) return null;
  return (
    <div role="alert" className="rise border-l-4 border-coral bg-raise px-4 py-3">
      {message}
      {onRetry && <button className="link ml-3" onClick={onRetry}>Try again</button>}
    </div>
  );
}
