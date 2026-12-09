"use client";

import { useEffect, useState } from "react";
import { useReducedMotion, useSpring } from "framer-motion";

export interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className = "",
}: AnimatedNumberProps) {
  const prefersReducedMotion = useReducedMotion();
  const spring = useSpring(value, { stiffness: 180, damping: 24, mass: 0.8 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }
    spring.set(value);
  }, [value, prefersReducedMotion, spring]);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }
    const unsub = spring.on("change", (latest) => {
      setDisplay(latest);
    });
    return () => unsub();
  }, [prefersReducedMotion, spring]);

  const shown = prefersReducedMotion ? value : display;
  const formatted = shown.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
