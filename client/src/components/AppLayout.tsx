import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../api/account";
import { useAuthStore } from "../store/authStore";
import Logo from "./Logo";
import Menu from "./Menu";

const links = [
  { to: "/app", label: "dashboard" },
  { to: "/app/new", label: "new analysis" },
  { to: "/app/resumes", label: "history" },
  { to: "/app/settings", label: "settings" },
];

export default function AppLayout() {
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  async function signOut() {
    await logout().catch(() => undefined);
    setSession(null);
    navigate("/");
  }

  return (
    <div className="min-h-screen">
      <header className="no-print flex items-center justify-between px-5 py-5 sm:px-8">
        <Logo to="/app" />
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end
              className={({ isActive }) =>
                `relative py-1 font-display font-semibold after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:bg-coral after:transition-transform after:duration-300 hover:text-coral hover:after:scale-x-100 ${isActive ? "text-coral after:scale-x-100" : "text-muted after:scale-x-0"}`}>
              {l.label}
            </NavLink>
          ))}
          <button className="font-display font-semibold text-muted hover:text-coral" onClick={signOut}>sign out</button>
        </nav>
        <Menu className="md:hidden" items={[...links, { label: "sign out", onClick: signOut }]} />
      </header>
      {/* The key replays the entrance on every page change. */}
      <main key={pathname} className="rise mx-auto w-full max-w-6xl px-5 pb-24 pt-8 sm:px-8">
        <Outlet />
      </main>
    </div>
  );
}
