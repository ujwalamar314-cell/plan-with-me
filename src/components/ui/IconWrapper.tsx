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
  neutral: "bg-violet-300/[0.08] border-violet-300/15 text-secondary",
  mastermind: "bg-violet-600/20 border-violet-400/35 text-violet-200",
  workhorse: "bg-fuchsia-500/18 border-fuchsia-400/35 text-fuchsia-200",
  devils_advocate: "bg-rose-600/20 border-rose-500/38 text-rose-200",
  success: "bg-violet-500/20 border-[#d4af37]/45 text-violet-100",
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
