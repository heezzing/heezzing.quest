"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/profile",   label: "Profile",   icon: "👤" },
  { href: "/workout",   label: "Workout",   icon: "💪" },
  { href: "/portfolio", label: "Portfolio", icon: "🛠️" },
  { href: "/study",     label: "Study",     icon: "📚" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        {/* 로고 */}
        <Link href="/" className="font-bold text-[var(--accent)] glow-text tracking-widest text-sm">
          heezzing.quest
        </Link>

        {/* 메뉴 */}
        <ul className="flex gap-1">
          {NAV_ITEMS.map(({ href, label, icon }) => {
            const active = pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`
                    flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-all
                    ${active
                      ? "bg-[var(--accent)] text-[var(--bg)] glow"
                      : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--bg-card)]"
                    }
                  `}
                >
                  <span>{icon}</span>
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
