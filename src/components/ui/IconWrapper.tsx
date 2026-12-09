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
  neutral: "bg-white/[0.06] border-white/15 text-white",
  mastermind: "bg-[#881337]/35 border-[#be185d]/50 text-white",
  workhorse: "bg-[#9f1239]/35 border-[#f43f5e]/50 text-white",
  devils_advocate: "bg-[#be123c]/35 border-[#fb7185]/50 text-white",
  success: "bg-[#881337]/30 border-white/25 text-white",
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
