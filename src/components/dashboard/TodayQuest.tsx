// Today's Quest - 오늘 할 일 요약
import Link from "next/link";

interface QuestItem {
  label: string;
  href: string;
  done: boolean;
  icon: string;
}

interface TodayQuestProps {
  quests: QuestItem[];
}

export default function TodayQuest({ quests }: TodayQuestProps) {
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-5">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
        Today&apos;s Quest
      </h3>

      <ul className="space-y-2">
        {quests.map(({ label, href, done, icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex items-center gap-3 rounded px-2 py-2 transition-colors hover:bg-[var(--bg)]"
            >
              {/* 완료 여부 */}
              <span className={`text-lg ${done ? "opacity-100" : "opacity-30"}`}>
                {done ? "✅" : "⬜"}
              </span>
              <span className="text-sm">{icon} {label}</span>
              {done && (
                <span className="ml-auto text-xs text-[var(--accent)]">+EXP</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
