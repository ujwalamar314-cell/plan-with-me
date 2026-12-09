"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MOTION_EASE } from "./ui";

export interface LogoProps {
  size?: number;
  showWordmark?: boolean;
}

export function Logo({ size = 36, showWordmark = true }: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();

  const ids = {
    bgBase: `${uid}-bg-base`,
    bgGlow: `${uid}-bg-glow`,
    rim: `${uid}-rim`,
    ribbonLeft: `${uid}-ribbon-left`,
    ribbonRight: `${uid}-ribbon-right`,
    ribbonTop: `${uid}-ribbon-top`,
    checkArc: `${uid}-check-arc`,
    nodeMastermind: `${uid}-node-mastermind`,
    nodeWorkhorse: `${uid}-node-workhorse`,
    nodeAdvocate: `${uid}-node-advocate`,
    glassSheen: `${uid}-glass-sheen`,
    shadow: `${uid}-shadow`,
  };

  return (
    <div className="inline-flex items-center gap-3 select-none group">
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
            : { scale: 1.06, rotateY: 8, rotateX: -6 }
        }
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 512 512"
          fill="none"
          aria-hidden="true"
          className="block drop-shadow-[0_6px_18px_rgba(124,58,237,0.42)]"
        >
          <defs>
            <linearGradient
              id={ids.bgBase}
              x1="64"
              y1="32"
              x2="448"
              y2="480"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#1E1035" />
              <stop offset="52%" stopColor="#110820" />
              <stop offset="100%" stopColor="#07040D" />
            </linearGradient>
            <radialGradient
              id={ids.bgGlow}
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(172 140) rotate(48) scale(340)"
            >
              <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.46" />
              <stop offset="55%" stopColor="#D946EF" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#07040D" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id={ids.rim}
              x1="48"
              y1="32"
              x2="464"
              y2="480"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.58" />
              <stop offset="45%" stopColor="#A78BFA" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.38" />
            </linearGradient>
            <linearGradient
              id={ids.ribbonLeft}
              x1="128"
              y1="146"
              x2="256"
              y2="380"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#C4B5FD" />
              <stop offset="55%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#4C1D95" />
            </linearGradient>
            <linearGradient
              id={ids.ribbonRight}
              x1="384"
              y1="146"
              x2="256"
              y2="380"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F5D0FE" />
              <stop offset="55%" stopColor="#D946EF" />
              <stop offset="100%" stopColor="#86198F" />
            </linearGradient>
            <linearGradient
              id={ids.ribbonTop}
              x1="136"
              y1="154"
              x2="376"
              y2="154"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="50%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#E879F9" />
            </linearGradient>
            <linearGradient
              id={ids.checkArc}
              x1="184"
              y1="242"
              x2="338"
              y2="196"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F5F2FA" />
              <stop offset="100%" stopColor="#DDD6FE" />
            </linearGradient>
            <radialGradient id={ids.nodeMastermind} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#EDE9FE" />
              <stop offset="45%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#5B21B6" />
            </radialGradient>
            <radialGradient id={ids.nodeWorkhorse} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FAE8FF" />
              <stop offset="45%" stopColor="#E879F9" />
              <stop offset="100%" stopColor="#A21CAF" />
            </radialGradient>
            <radialGradient id={ids.nodeAdvocate} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFE4E6" />
              <stop offset="45%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#881337" />
            </radialGradient>
            <linearGradient
              id={ids.glassSheen}
              x1="110"
              y1="36"
              x2="340"
              y2="280"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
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
                dy="18"
                stdDeviation="16"
                floodColor="#04010A"
                floodOpacity="0.78"
              />
            </filter>
          </defs>

          <rect
            x="24"
            y="24"
            width="464"
            height="464"
            rx="116"
            fill={`url(#${ids.bgBase})`}
          />
          <rect
            x="24"
            y="24"
            width="464"
            height="464"
            rx="116"
            fill={`url(#${ids.bgGlow})`}
          />
          <path
            d="M140 24H372C436.065 24 488 75.935 488 140V196C396 154 218 148 24 226V140C24 75.935 75.935 24 140 24Z"
            fill={`url(#${ids.glassSheen})`}
          />
          <rect
            x="25.5"
            y="25.5"
            width="461"
            height="461"
            rx="114.5"
            stroke={`url(#${ids.rim})`}
            strokeWidth="3"
          />

          <g filter={`url(#${ids.shadow})`}>
            <path
              d="M148 164L364 164"
              stroke={`url(#${ids.ribbonTop})`}
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path
              d="M148 164L256 362"
              stroke={`url(#${ids.ribbonLeft})`}
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path
              d="M364 164L256 362"
              stroke={`url(#${ids.ribbonRight})`}
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path
              d="M164 156L348 156"
              stroke="#FFFFFF"
              strokeOpacity="0.32"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M156 178L248 346"
              stroke="#FFFFFF"
              strokeOpacity="0.22"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle
              cx="256"
              cy="236"
              r="54"
              fill="#0B0516"
              fillOpacity="0.82"
              stroke="#D4AF37"
              strokeOpacity="0.28"
              strokeWidth="2.5"
            />
            <path
              d="M232 237L249 254L284 217"
              stroke={`url(#${ids.checkArc})`}
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle
              cx="148"
              cy="164"
              r="36"
              fill={`url(#${ids.nodeMastermind})`}
            />
            <ellipse
              cx="138"
              cy="152"
              rx="13"
              ry="8"
              transform="rotate(-25 138 152)"
              fill="#FFFFFF"
              fillOpacity="0.48"
            />
            <circle
              cx="364"
              cy="164"
              r="36"
              fill={`url(#${ids.nodeWorkhorse})`}
            />
            <ellipse
              cx="354"
              cy="152"
              rx="13"
              ry="8"
              transform="rotate(-25 354 152)"
              fill="#FFFFFF"
              fillOpacity="0.5"
            />
            <circle
              cx="256"
              cy="362"
              r="36"
              fill={`url(#${ids.nodeAdvocate})`}
            />
            <ellipse
              cx="246"
              cy="350"
              rx="13"
              ry="8"
              transform="rotate(-25 246 350)"
              fill="#FFFFFF"
              fillOpacity="0.45"
            />
          </g>
        </svg>

        {!prefersReducedMotion && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[24%] bg-gradient-to-r from-transparent via-violet-200/25 to-transparent opacity-0 group-hover:opacity-100"
            initial={false}
            transition={{ duration: 0.45, ease: MOTION_EASE }}
          />
        )}
      </motion.div>

      {showWordmark && (
        <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-primary">
          plan
          <span className="text-violet-400">-</span>
          with
          <span className="text-fuchsia-400">-</span>
          me
        </span>
      )}
    </div>
  );
}
