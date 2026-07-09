interface ScoreGaugeProps {
  label: string;
  score: number;
}

// Simple circular progress ring built with SVG stroke-dasharray
export default function ScoreGauge({ label, score }: ScoreGaugeProps) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  const color = score >= 80 ? "#16a34a" : score >= 50 ? "#ca8a04" : "#dc2626";

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="90" height="90" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="8" />
        <circle
          cx="45"
          cy="45"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 45 45)"
        />
        <text x="45" y="50" textAnchor="middle" fontSize="18" fontWeight="700" fill="#111827">
          {score}
        </text>
      </svg>
      <span className="text-sm text-gray-600 text-center">{label}</span>
    </div>
  );
}
