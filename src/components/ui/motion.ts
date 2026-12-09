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
    glow: string;
    badgeBg: string;
    badgeText: string;
    border: string;
  }
> = {
  mastermind: {
    name: "Mastermind",
    role: "Strategist",
    color: "#818cf8",
    glow: "rgba(129, 140, 248, 0.35)",
    badgeBg: "bg-indigo-500/15",
    badgeText: "text-indigo-300",
    border: "border-indigo-400/35",
  },
  workhorse: {
    name: "Workhorse",
    role: "Builder",
    color: "#22d3ee",
    glow: "rgba(34, 211, 238, 0.35)",
    badgeBg: "bg-cyan-500/15",
    badgeText: "text-cyan-300",
    border: "border-cyan-400/35",
  },
  devils_advocate: {
    name: "Devil's Advocate",
    role: "Auditor",
    color: "#fb7185",
    glow: "rgba(251, 113, 133, 0.35)",
    badgeBg: "bg-rose-500/15",
    badgeText: "text-rose-300",
    border: "border-rose-400/35",
  },
};
