// 캐릭터 Stats 표시 (Strength / Intelligence / Skills / Consistency)
import ProgressBar from "@/components/ui/ProgressBar";
import type { CharacterStats } from "@/types";

interface StatsCardProps {
  stats: CharacterStats;
}

const STAT_LIST: { key: keyof CharacterStats; label: string; icon: string; color: string }[] = [
  { key: "strength",     label: "Strength",     icon: "⚔️",  color: "#ef4444" },
  { key: "intelligence", label: "Intelligence", icon: "🧠",  color: "#3b82f6" },
  { key: "skills",       label: "Skills",       icon: "🛠️",  color: "#a855f7" },
  { key: "consistency",  label: "Consistency",  icon: "🔥",  color: "#f97316" },
];

export default function StatsCard({ stats }: StatsCardProps) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-5">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
        Character Stats
      </h3>

      <div className="space-y-3">
        {STAT_LIST.map(({ key, label, icon, color }) => (
          <div key={key}>
            <div className="mb-1 flex items-center gap-1.5 text-xs text-[var(--text)]">
              <span>{icon}</span>
              <span>{label}</span>
            </div>
            <ProgressBar value={stats[key]} showValue={true} color={color} size="sm" />
          </div>
        ))}
      </div>
    </div>
  );
}
