import type { ReactNode } from "react";

export interface IconWrapperProps {
  size?: "sm" | "md" | "lg";
  tone?: "neutral" | "mastermind" | "workhorse" | "devils_advocate" | "success";
  className?: string;
  children: ReactNode;
}

const SIZE_CLASSES = {
  sm: "h-7 w-7 rounded-[var(--radius-sm)]",
  md: "h-9 w-9 rounded-[var(--radius-md)]",
  lg: "h-11 w-11 rounded-[var(--radius-md)]",
};

const TONE_CLASSES = {
  neutral: "bg-white/[0.06] border-white/10 text-secondary",
  mastermind: "bg-indigo-500/15 border-indigo-400/30 text-indigo-300",
  workhorse: "bg-cyan-500/15 border-cyan-400/30 text-cyan-300",
  devils_advocate: "bg-rose-500/15 border-rose-400/30 text-rose-300",
  success: "bg-emerald-500/15 border-emerald-400/30 text-emerald-300",
};

export function IconWrapper({
  size = "md",
  tone = "neutral",
  className = "",
  children,
}: IconWrapperProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border ${SIZE_CLASSES[size]} ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
