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
  neutral: "bg-white/[0.06] text-white/85 border-white/15",
  primary: "bg-[#881337]/35 text-white border-[#be185d]/45",
  secondary: "bg-[#9f1239]/30 text-white border-[#f43f5e]/45",
  success: "bg-[#881337]/30 text-white border-white/25",
  warning: "bg-[#be123c]/30 text-white border-[#fb7185]/45",
  danger: "bg-[#be123c]/35 text-white border-[#f43f5e]/55",
  mastermind: "bg-[#881337]/35 text-white border-[#be185d]/50",
  workhorse: "bg-[#9f1239]/35 text-white border-[#f43f5e]/50",
  devils_advocate: "bg-[#be123c]/35 text-white border-[#fb7185]/50",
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
