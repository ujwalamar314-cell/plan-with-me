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
    nodeIndigo: `${uid}-node-indigo`,
    nodeCyan: `${uid}-node-cyan`,
    nodeRose: `${uid}-node-rose`,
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
          className="block drop-shadow-[0_6px_16px_rgba(99,102,241,0.35)]"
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
              <stop offset="0%" stopColor="#1A1F36" />
              <stop offset="52%" stopColor="#0E1120" />
              <stop offset="100%" stopColor="#070912" />
            </linearGradient>
            <radialGradient
              id={ids.bgGlow}
              cx="0"
              cy="0"
              r="1"
              gradientUnits="userSpaceOnUse"
              gradientTransform="translate(172 140) rotate(48) scale(340)"
            >
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.42" />
              <stop offset="55%" stopColor="#22D3EE" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#070912" stopOpacity="0" />
            </radialGradient>
            <linearGradient
              id={ids.rim}
              x1="48"
              y1="32"
              x2="464"
              y2="480"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
              <stop offset="45%" stopColor="#818CF8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient
              id={ids.ribbonLeft}
              x1="128"
              y1="146"
              x2="256"
              y2="380"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#A5B4FC" />
              <stop offset="55%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#3730A3" />
            </linearGradient>
            <linearGradient
              id={ids.ribbonRight}
              x1="384"
              y1="146"
              x2="256"
              y2="380"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="55%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#0E7490" />
            </linearGradient>
            <linearGradient
              id={ids.ribbonTop}
              x1="136"
              y1="154"
              x2="376"
              y2="154"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#22D3EE" />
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
              <stop offset="100%" stopColor="#A5F3FC" />
            </linearGradient>
            <radialGradient id={ids.nodeIndigo} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#E0E7FF" />
              <stop offset="45%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#4338CA" />
            </radialGradient>
            <radialGradient id={ids.nodeCyan} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ECFEFF" />
              <stop offset="45%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#0E7490" />
            </radialGradient>
            <radialGradient id={ids.nodeRose} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFE4E6" />
              <stop offset="45%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#BE123C" />
            </radialGradient>
            <linearGradient
              id={ids.glassSheen}
              x1="110"
              y1="36"
              x2="340"
              y2="280"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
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
                floodColor="#02040A"
                floodOpacity="0.72"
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
              strokeOpacity="0.34"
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
              fill="#0B0F1E"
              fillOpacity="0.78"
              stroke="#FFFFFF"
              strokeOpacity="0.16"
              strokeWidth="3"
            />
            <path
              d="M232 237L249 254L284 217"
              stroke={`url(#${ids.checkArc})`}
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="148" cy="164" r="36" fill={`url(#${ids.nodeIndigo})`} />
            <ellipse
              cx="138"
              cy="152"
              rx="13"
              ry="8"
              transform="rotate(-25 138 152)"
              fill="#FFFFFF"
              fillOpacity="0.52"
            />
            <circle cx="364" cy="164" r="36" fill={`url(#${ids.nodeCyan})`} />
            <ellipse
              cx="354"
              cy="152"
              rx="13"
              ry="8"
              transform="rotate(-25 354 152)"
              fill="#FFFFFF"
              fillOpacity="0.55"
            />
            <circle cx="256" cy="362" r="36" fill={`url(#${ids.nodeRose})`} />
            <ellipse
              cx="246"
              cy="350"
              rx="13"
              ry="8"
              transform="rotate(-25 246 350)"
              fill="#FFFFFF"
              fillOpacity="0.48"
            />
          </g>
        </svg>

        {!prefersReducedMotion && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[24%] bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 group-hover:opacity-100"
            initial={false}
            transition={{ duration: 0.45, ease: MOTION_EASE }}
          />
        )}
      </motion.div>

      {showWordmark && (
        <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-primary">
          plan
          <span className="text-indigo-400">-</span>
          with
          <span className="text-cyan-400">-</span>
          me
        </span>
      )}
    </div>
  );
}
