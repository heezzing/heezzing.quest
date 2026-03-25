"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "ghost" | "danger";
  size?: "sm" | "md";
}

const VARIANT_MAP = {
  primary: "bg-[var(--accent)] text-[var(--bg)] hover:bg-[var(--accent-dim)] glow",
  ghost:   "border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--accent)]",
  danger:  "border border-red-500/50 text-red-400 hover:bg-red-500/10",
};

const SIZE_MAP = {
  sm: "px-2.5 py-1 text-xs",
  md: "px-4 py-2 text-sm",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        inline-flex items-center gap-1.5 rounded font-medium transition-all
        disabled:opacity-40 disabled:cursor-not-allowed
        ${VARIANT_MAP[variant]}
        ${SIZE_MAP[size]}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
