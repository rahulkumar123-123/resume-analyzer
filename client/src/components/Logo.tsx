import { Link } from "react-router-dom";

export default function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="font-display text-2xl font-bold lowercase text-coral">
      resumind
    </Link>
  );
}
