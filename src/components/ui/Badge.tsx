// 기술 스택 / 상태 뱃지
interface BadgeProps {
  label: string;
  variant?: "default" | "accent" | "muted" | "todo" | "ing" | "finish";
}

const VARIANT_MAP = {
  default:  "border-[var(--border)] text-[var(--text)]",
  accent:   "border-[var(--accent)] text-[var(--accent)]",
  muted:    "border-[var(--border)] text-[var(--text-muted)]",
  todo:     "border-yellow-500/50 text-yellow-400 bg-yellow-500/10",
  ing:      "border-blue-500/50 text-blue-400 bg-blue-500/10",
  finish:   "border-[var(--accent)]/50 text-[var(--accent)] bg-[var(--accent)]/10",
};

export default function Badge({ label, variant = "default" }: BadgeProps) {
  return (
    <span
      className={`inline-block rounded border px-2 py-0.5 text-xs font-medium ${VARIANT_MAP[variant]}`}
    >
      {label}
    </span>
  );
}
