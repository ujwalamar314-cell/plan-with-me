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
  neutral: "bg-violet-300/[0.08] text-secondary border-violet-300/15",
  primary: "bg-violet-600/20 text-violet-200 border-violet-400/35",
  secondary: "bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/35",
  success: "bg-violet-500/20 text-violet-100 border-[#d4af37]/45",
  warning: "bg-fuchsia-500/18 text-fuchsia-200 border-fuchsia-400/35",
  danger: "bg-rose-600/20 text-rose-200 border-rose-500/38",
  mastermind: "bg-violet-600/20 text-violet-200 border-violet-400/40",
  workhorse: "bg-fuchsia-500/18 text-fuchsia-200 border-fuchsia-400/40",
  devils_advocate: "bg-rose-600/20 text-rose-200 border-rose-500/40",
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
