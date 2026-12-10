import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

export interface MenuItem { label: string; to?: string; href?: string; onClick?: () => void }

export default function Menu({ items, className = "" }: { items: MenuItem[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [open]);

  const bar = "block h-0.5 transition-all duration-300";
  return (
    <div className={className}>
      <button className={`relative z-50 flex w-9 flex-col items-end gap-1.5 py-2 ${open ? "text-deep" : "text-coral"}`}
        aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className={`${bar} bg-current ${open ? "w-7 translate-y-2 rotate-45" : "w-5"}`} />
        <span className={`${bar} bg-current ${open ? "w-0" : "w-7"}`} />
        <span className={`${bar} bg-current ${open ? "w-7 -translate-y-2 -rotate-45" : "w-4"}`} />
      </button>
      <nav className={`menu fixed inset-0 z-40 flex flex-col justify-center gap-2 bg-coral px-8 text-deep ${open ? "open" : ""}`}>
        {items.map((item, i) => {
          const props = {
            key: item.label,
            className: `w-fit text-left font-display text-5xl font-medium lowercase transition-all duration-500 hover:translate-x-4 sm:text-7xl ${open ? "opacity-100" : "translate-y-8 opacity-0"}`,
            style: { transitionDelay: open ? `${120 + i * 60}ms` : "0ms" },
            onClick: () => { setOpen(false); item.onClick?.(); },
          };
          if (item.to) return <Link {...props} key={item.label} to={item.to}>{item.label}</Link>;
          if (item.href) return <a {...props} key={item.label} href={item.href}>{item.label}</a>;
          return <button {...props} key={item.label}>{item.label}</button>;
        })}
      </nav>
    </div>
  );
}
