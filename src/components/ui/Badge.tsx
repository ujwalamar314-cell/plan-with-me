import type { ReactNode } from "react";

export type BadgeVariant =
  | "neutral"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger"
  | "mastermind"
  | "workhorse"
  | "devils_advocate";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-white/[0.06] text-secondary border-white/10",
  primary: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
  secondary: "bg-cyan-500/15 text-cyan-300 border-cyan-400/30",
  success: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  warning: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  danger: "bg-rose-500/15 text-rose-300 border-rose-400/30",
  mastermind: "bg-indigo-500/15 text-indigo-300 border-indigo-400/35",
  workhorse: "bg-cyan-500/15 text-cyan-300 border-cyan-400/35",
  devils_advocate: "bg-rose-500/15 text-rose-300 border-rose-400/35",
};

export interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
