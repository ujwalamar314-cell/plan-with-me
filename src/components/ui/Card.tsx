"use client";

import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { fadeUpVariants } from "./motion";

export type CardTone = "surface" | "elevated" | "interactive" | "floating";

export interface CardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  tone?: CardTone;
  children: ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  surface: "bg-transparent",
  elevated:
    "bg-white/[0.04] border border-white/15 backdrop-blur-2xl shadow-[var(--shadow-surface)]",
  interactive:
    "bg-transparent transition-colors hover:bg-white/[0.03]",
  floating: "bg-transparent",
};

export function Card({
  tone = "floating",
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
