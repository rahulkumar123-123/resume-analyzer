import { PointerEvent, useRef } from "react";

/** A big word whose letters turn bold as the pointer gets close, like a type specimen. */
export default function LiveWord({ word, className = "" }: { word: string; className?: string }) {
  const letters = useRef<(HTMLSpanElement | null)[]>([]);

  function move(e: PointerEvent) {
    for (const el of letters.current) {
      if (!el) continue;
      const box = el.getBoundingClientRect();
      const near = Math.max(0, 1 - Math.hypot(e.clientX - (box.left + box.width / 2), e.clientY - (box.top + box.height / 2)) / 260);
      el.style.fontWeight = String(Math.round(400 + near * 300));
      el.style.transform = `translateY(${-near * 0.06}em)`;
    }
  }

  function leave() {
    for (const el of letters.current) if (el) { el.style.fontWeight = ""; el.style.transform = ""; }
  }

  return (
    <h1 className={`select-none whitespace-nowrap font-display leading-none text-coral ${className}`}
      aria-label={word} onPointerMove={move} onPointerLeave={leave}>
      {[...word].map((char, i) => (
        <span key={i} aria-hidden className="letter" style={{ "--d": `${i * 70}ms` } as React.CSSProperties}>
          {/* The hidden bold copy reserves the width, so neighbours do not jitter. */}
          <span className="grid justify-items-center">
            <span className="invisible col-start-1 row-start-1 font-bold">{char}</span>
            <span ref={(el) => (letters.current[i] = el)}
              className="col-start-1 row-start-1 font-normal transition-[font-weight,transform] duration-150">{char}</span>
          </span>
        </span>
      ))}
    </h1>
  );
}
