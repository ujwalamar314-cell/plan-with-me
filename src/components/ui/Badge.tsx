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
  neutral: "text-white/75",
  primary: "text-rose-200",
  secondary: "text-rose-200",
  success: "text-rose-200",
  warning: "text-rose-300",
  danger: "text-rose-300",
  mastermind: "text-rose-200",
  workhorse: "text-rose-200",
  devils_advocate: "text-rose-300",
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
      className={`inline-flex items-center gap-1.5 text-xs font-medium tracking-wide ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
