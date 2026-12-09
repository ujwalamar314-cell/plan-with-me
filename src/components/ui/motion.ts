import type { Transition, Variants } from "framer-motion";
import type { AgentName } from "@/lib/schemas";

export const MOTION_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const MOTION_TIMINGS = {
  fast: 0.16,
  base: 0.28,
  slow: 0.46,
  stagger: 0.055,
} as const;

export const MOTION_SPRING: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 30,
  mass: 0.85,
};

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_TIMINGS.base, ease: MOTION_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: MOTION_TIMINGS.fast, ease: MOTION_EASE },
  },
};

export const scaleInVariants: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: MOTION_TIMINGS.base, ease: MOTION_EASE },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: { duration: MOTION_TIMINGS.fast, ease: MOTION_EASE },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: MOTION_TIMINGS.stagger,
      delayChildren: 0.04,
    },
  },
};

export const AGENT_IDENTITY: Record<
  AgentName,
  {
    name: string;
    role: string;
    color: string;
    rgb: [number, number, number];
    glow: string;
    badgeBg: string;
    badgeText: string;
    border: string;
  }
> = {
  mastermind: {
    name: "Mastermind",
    role: "Strategist",
    color: "#be185d",
    rgb: [190, 24, 93],
    glow: "rgba(190, 24, 93, 0.45)",
    badgeBg: "bg-[#881337]/30",
    badgeText: "text-white",
    border: "border-[#be185d]/50",
  },
  workhorse: {
    name: "Workhorse",
    role: "Builder",
    color: "#f43f5e",
    rgb: [244, 63, 94],
    glow: "rgba(244, 63, 94, 0.42)",
    badgeBg: "bg-[#9f1239]/30",
    badgeText: "text-white",
    border: "border-[#f43f5e]/50",
  },
  devils_advocate: {
    name: "Devil's Advocate",
    role: "Auditor",
    color: "#fb7185",
    rgb: [251, 113, 133],
    glow: "rgba(225, 29, 72, 0.45)",
    badgeBg: "bg-[#be123c]/30",
    badgeText: "text-white",
    border: "border-[#fb7185]/50",
  },
};
