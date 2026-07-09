interface BadgeProps {
  score: number;
}

// Green/yellow/red badge based on score thresholds
export default function Badge({ score }: BadgeProps) {
  const color =
    score >= 80
      ? "bg-green-100 text-green-800"
      : score >= 50
      ? "bg-yellow-100 text-yellow-800"
      : "bg-red-100 text-red-800";

  return (
    <span className={`px-2.5 py-1 rounded-full text-sm font-semibold ${color}`}>
      {score}/100
    </span>
  );
}
