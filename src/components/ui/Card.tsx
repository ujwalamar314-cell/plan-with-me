"use client";

import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { fadeUpVariants } from "./motion";

export type CardTone = "surface" | "elevated" | "interactive";

export interface CardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  tone?: CardTone;
  children: ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  surface:
    "bg-[var(--bg-surface)] border border-[var(--border-subtle)] backdrop-blur-xl shadow-[var(--shadow-surface)]",
  elevated:
    "bg-[var(--bg-surface-elevated)] border border-[var(--border-strong)] backdrop-blur-2xl shadow-[var(--shadow-surface)]",
  interactive:
    "bg-[var(--bg-surface)] border border-[var(--border-subtle)] backdrop-blur-xl shadow-[var(--shadow-surface)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]",
};

export function Card({
  tone = "surface",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <motion.div
      variants={fadeUpVariants}
      className={`rounded-[var(--radius-lg)] ${TONE_CLASSES[tone]} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
