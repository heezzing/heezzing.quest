// 재사용 카드 컴포넌트
import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

export default function Card({ children, className = "", glow = false }: CardProps) {
  return (
    <div
      className={`
        rounded-lg border border-[var(--border)] bg-[var(--bg-card)] p-4
        ${glow ? "glow" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
