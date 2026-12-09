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
    color: "#8b5cf6",
    rgb: [139, 92, 246],
    glow: "rgba(124, 58, 237, 0.4)",
    badgeBg: "bg-violet-500/15",
    badgeText: "text-violet-200",
    border: "border-violet-400/40",
  },
  workhorse: {
    name: "Workhorse",
    role: "Builder",
    color: "#e879f9",
    rgb: [232, 121, 249],
    glow: "rgba(217, 70, 239, 0.38)",
    badgeBg: "bg-fuchsia-500/15",
    badgeText: "text-fuchsia-200",
    border: "border-fuchsia-400/40",
  },
  devils_advocate: {
    name: "Devil's Advocate",
    role: "Auditor",
    color: "#e11d48",
    rgb: [225, 29, 72],
    glow: "rgba(225, 29, 72, 0.42)",
    badgeBg: "bg-rose-600/18",
    badgeText: "text-rose-200",
    border: "border-rose-500/45",
  },
};
