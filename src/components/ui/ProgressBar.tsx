// EXP / Stats progress bar
interface ProgressBarProps {
  value: number;       // 0~100
  label?: string;
  showValue?: boolean;
  color?: string;      // tailwind color or css var
  size?: "sm" | "md" | "lg";
}

const SIZE_MAP = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

export default function ProgressBar({
  value,
  label,
  showValue = true,
  color = "var(--accent)",
  size = "md",
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="mb-1 flex justify-between text-xs text-[var(--text-muted)]">
          {label && <span>{label}</span>}
          {showValue && <span className="text-[var(--accent)]">{clamped}%</span>}
        </div>
      )}
      <div className={`w-full rounded-full bg-[var(--border)] ${SIZE_MAP[size]}`}>
        <div
          className={`${SIZE_MAP[size]} rounded-full transition-all duration-500`}
          style={{
            width: `${clamped}%`,
            backgroundColor: color,
            boxShadow: `0 0 6px ${color}`,
          }}
        />
      </div>
    </div>
  );
}
