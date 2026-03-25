// 메인 대시보드 - 레벨 + EXP 바
import ProgressBar from "@/components/ui/ProgressBar";
import type { CharacterLevel } from "@/types";

interface LevelCardProps {
  level: CharacterLevel;
}

export default function LevelCard({ level }: LevelCardProps) {
  const expPercent = Math.floor((level.current_exp / level.max_exp) * 100);

  return (
    <div className="rounded-lg border border-[var(--accent)]/30 bg-[var(--bg-card)] p-5 glow">
      {/* 레벨 표시 */}
      <div className="mb-3 flex items-baseline gap-2">
        <span className="text-xs text-[var(--text-muted)] uppercase tracking-widest">Level</span>
        <span className="text-4xl font-bold text-[var(--accent)] glow-text">{level.level}</span>
      </div>

      {/* EXP 바 */}
      <ProgressBar
        value={expPercent}
        label="EXP"
        size="lg"
      />

      <p className="mt-1 text-right text-xs text-[var(--text-muted)]">
        {level.current_exp.toLocaleString()} / {level.max_exp.toLocaleString()}
      </p>
    </div>
  );
}
