"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MOTION_EASE } from "./ui";

export interface LogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function Logo({ size = 36, showWordmark = false }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();

  const ids = {
    ribbonLeft: `${uid}-ribbon-left`,
    ribbonRight: `${uid}-ribbon-right`,
    ribbonTop: `${uid}-ribbon-top`,
    checkArc: `${uid}-check-arc`,
    nodeMastermind: `${uid}-node-mastermind`,
    nodeWorkhorse: `${uid}-node-workhorse`,
    nodeAdvocate: `${uid}-node-advocate`,
    shadow: `${uid}-shadow`,
  };

  return (
    <div
      className="inline-flex items-center gap-3 select-none group"
      role="img"
      aria-label="plan-with-me"
    >
      <motion.div
        className="relative shrink-0"
        style={{ width: size, height: size }}
        animate={
          prefersReducedMotion
            ? undefined
            : {
                y: [0, -2, 0],
                rotateZ: [0, 1.2, 0, -1.2, 0],
              }
        }
        transition={
          prefersReducedMotion
            ? undefined
            : {
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        whileHover={
          prefersReducedMotion
            ? undefined
            : { scale: 1.07, rotateY: 8, rotateX: -6 }
        }
      >
        <svg
          width={size}
          height={size}
          viewBox="64 84 384 364"
          fill="none"
          aria-hidden="true"
          className="block drop-shadow-[0_6px_16px_rgba(159,18,57,0.48)]"
        >
          <defs>
            <linearGradient
              id={ids.ribbonLeft}
              x1="128"
              y1="146"
              x2="256"
              y2="380"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FDA4AF" />
              <stop offset="55%" stopColor="#9F1239" />
              <stop offset="100%" stopColor="#4C0519" />
            </linearGradient>
            <linearGradient
              id={ids.ribbonRight}
              x1="384"
              y1="146"
              x2="256"
              y2="380"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FECDD3" />
              <stop offset="55%" stopColor="#BE185D" />
              <stop offset="100%" stopColor="#500724" />
            </linearGradient>
            <linearGradient
              id={ids.ribbonTop}
              x1="136"
              y1="154"
              x2="376"
              y2="154"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#BE185D" />
              <stop offset="50%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#F43F5E" />
            </linearGradient>
            <linearGradient
              id={ids.checkArc}
              x1="184"
              y1="242"
              x2="338"
              y2="196"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FFE4E6" />
            </linearGradient>
            <radialGradient id={ids.nodeMastermind} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFE4E6" />
              <stop offset="45%" stopColor="#BE185D" />
              <stop offset="100%" stopColor="#500724" />
            </radialGradient>
            <radialGradient id={ids.nodeWorkhorse} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFE4E6" />
              <stop offset="45%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#881337" />
            </radialGradient>
            <radialGradient id={ids.nodeAdvocate} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFF1F2" />
              <stop offset="45%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#4C0519" />
            </radialGradient>
            <filter
              id={ids.shadow}
              x="72"
              y="96"
              width="368"
              height="352"
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feDropShadow
                dx="0"
                dy="14"
                stdDeviation="12"
                floodColor="#000000"
                floodOpacity="0.72"
              />
            </filter>
          </defs>

          <g filter={`url(#${ids.shadow})`}>
            <path
              d="M132 152L380 152"
              stroke={`url(#${ids.ribbonTop})`}
              strokeWidth="32"
              strokeLinecap="round"
            />
            <path
              d="M132 152L256 380"
              stroke={`url(#${ids.ribbonLeft})`}
              strokeWidth="32"
              strokeLinecap="round"
            />
            <path
              d="M380 152L256 380"
              stroke={`url(#${ids.ribbonRight})`}
              strokeWidth="32"
              strokeLinecap="round"
            />
            <path
              d="M150 143L362 143"
              stroke="#FFFFFF"
              strokeOpacity="0.34"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M142 168L247 360"
              stroke="#FFFFFF"
              strokeOpacity="0.24"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="256"
              cy="236"
              r="58"
              fill="#0A0205"
              fillOpacity="0.9"
              stroke="#FFFFFF"
              strokeOpacity="0.22"
              strokeWidth="2.5"
            />
            <path
              d="M230 237L248 255L286 215"
              stroke={`url(#${ids.checkArc})`}
              strokeWidth="15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="132"
              cy="152"
              r="40"
              fill={`url(#${ids.nodeMastermind})`}
            />
            <ellipse
              cx="121"
              cy="139"
              rx="14"
              ry="9"
              transform="rotate(-25 121 139)"
              fill="#FFFFFF"
              fillOpacity="0.52"
            />
            <circle
              cx="380"
              cy="152"
              r="40"
              fill={`url(#${ids.nodeWorkhorse})`}
            />
            <ellipse
              cx="369"
              cy="139"
              rx="14"
              ry="9"
              transform="rotate(-25 369 139)"
              fill="#FFFFFF"
              fillOpacity="0.54"
            />
            <circle
              cx="256"
              cy="380"
              r="40"
              fill={`url(#${ids.nodeAdvocate})`}
            />
            <ellipse
              cx="245"
              cy="367"
              rx="14"
              ry="9"
              transform="rotate(-25 245 367)"
              fill="#FFFFFF"
              fillOpacity="0.48"
            />
          </g>
        </svg>

        {!prefersReducedMotion && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-rose-200/20 to-transparent opacity-0 group-hover:opacity-100"
            initial={false}
            transition={{ duration: 0.45, ease: MOTION_EASE }}
          />
        )}
      </motion.div>

      {showWordmark && (
        <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-white">
          plan-with-me
        </span>
      )}
    </div>
  );
}
