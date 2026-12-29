"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/profile",   label: "Profile",   icon: "👤" },
  { href: "/workout",   label: "Workout",   icon: "💪" },
  { href: "/portfolio", label: "Portfolio", icon: "🛠️" },
  { href: "/study",     label: "Study",     icon: "📚" },
  { href: "/daily",     label: "Daily",     icon: "📅" },
  { href: "/opic",      label: "OPIc",      icon: "🎤" },
];

// 로고 + 메뉴만 담당 (nav wrapper는 NavbarWrapper에서)
export default function Navbar() {
  const pathname = usePathname();

  return (
    // 휴대폰에서는 메뉴가 둘째 줄로 내려간다
    <div className="contents items-center gap-4 sm:flex">
      {/* 로고 */}
      <Link href="/" className="font-bold text-[#22c55e] tracking-widest text-sm" style={{ textShadow: "0 0 10px rgba(34,197,94,0.6)" }}>
        heezzing.quest
      </Link>

      {/* 메뉴 */}
      <ul className="order-last flex w-full justify-between gap-1 sm:order-none sm:w-auto sm:justify-start">
        {NAV_ITEMS.map(({ href, label, icon }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                className={`
                  flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-all
                  ${active
                    ? "bg-[#22c55e] text-[#0f172a]"
                    : "text-[#6b7280] hover:text-[#e5e7eb] hover:bg-[#1e293b]"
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
  );
}
