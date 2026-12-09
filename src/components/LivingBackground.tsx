"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import type { AgentName } from "@/lib/schemas";
import type { RunStatus } from "./usePlanRun";

export interface LivingBackgroundProps {
  activeAgent: AgentName | null;
  status: RunStatus;
  transitionKey: number;
  isReturnPass: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  radius: number;
  baseAlpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  rgb: [number, number, number];
}

const CALM_VIOLET: [number, number, number] = [109, 40, 217];
const AGENT_RGB: Record<AgentName, [number, number, number]> = {
  mastermind: [139, 92, 246],
  workhorse: [232, 121, 249],
  devils_advocate: [225, 29, 72],
};
const CRIMSON_FLASH: [number, number, number] = [225, 29, 72];

const emptySubscribe = () => () => {};

function isLowPowerDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 4;
  return cores <= 2 || mem <= 2;
}

export function LivingBackground({
  activeAgent,
  status,
  transitionKey,
  isReturnPass,
}: LivingBackgroundProps) {
  const prefersReducedMotion = useReducedMotion();
  const lowPower = useSyncExternalStore(
    emptySubscribe,
    isLowPowerDevice,
    () => false
  );
  const disableCanvas = Boolean(prefersReducedMotion || lowPower);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    targetRgb: CALM_VIOLET as [number, number, number],
    currentRgb: [...CALM_VIOLET] as [number, number, number],
    pulse: 0,
    crimsonFlash: 0,
  });

  useEffect(() => {
    const nextRgb =
      status === "running" && activeAgent
        ? AGENT_RGB[activeAgent]
        : CALM_VIOLET;
    stateRef.current.targetRgb = nextRgb;
  }, [activeAgent, status]);

  useEffect(() => {
    if (transitionKey > 0) {
      stateRef.current.pulse = 1;
    }
  }, [transitionKey]);

  useEffect(() => {
    if (isReturnPass) {
      stateRef.current.crimsonFlash = 1;
    }
  }, [isReturnPass, transitionKey]);

  useEffect(() => {
    if (disableCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles: Particle[] = [];
    const ripples: Ripple[] = [];

    const pointer = {
      x: width * 0.5,
      y: height * 0.42,
      targetX: width * 0.5,
      targetY: height * 0.42,
      lastMovedAt: 0,
    };
    let scrollY = window.scrollY || 0;
    let rafId = 0;
    let paused = document.hidden;

    const initParticles = () => {
      const areaCount = Math.floor((width * height) / 28000);
      const maxForViewport = width < 640 ? 26 : 54;
      const count = Math.max(18, Math.min(maxForViewport, areaCount));
      particles = Array.from({ length: count }, (_, i) => {
        const depth = i % 3 === 0 ? 0.45 : 1.0;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28 * depth,
          vy: (Math.random() - 0.5) * 0.28 * depth,
          depth,
          radius: depth < 0.7 ? 1.15 : 1.75,
          baseAlpha: depth < 0.7 ? 0.22 : 0.44,
        };
      });
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.lastMovedAt = performance.now();
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.lastMovedAt = performance.now();
      const rgb = stateRef.current.currentRgb;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: Math.min(280, Math.max(width, height) * 0.28),
        alpha: 0.45,
        rgb: [Math.round(rgb[0]), Math.round(rgb[1]), Math.round(rgb[2])],
      });
    };

    const onScroll = () => {
      scrollY = window.scrollY || 0;
    };

    const onVisibilityChange = () => {
      paused = document.hidden;
      if (!paused && rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    const render = (now: number) => {
      rafId = 0;
      if (paused) return;

      const s = stateRef.current;
      // Smoothly lerp color toward active agent or calm violet
      for (let c = 0; c < 3; c++) {
        const target =
          s.crimsonFlash > 0.05
            ? CRIMSON_FLASH[c] * s.crimsonFlash +
              s.targetRgb[c] * (1 - s.crimsonFlash)
            : s.targetRgb[c];
        s.currentRgb[c] += (target - s.currentRgb[c]) * 0.05;
      }
      s.pulse *= 0.94;
      s.crimsonFlash *= 0.92;

      const r = Math.round(s.currentRgb[0]);
      const g = Math.round(s.currentRgb[1]);
      const b = Math.round(s.currentRgb[2]);

      // Gentle idle orbital drift if pointer hasn't moved recently (great for touch/idle)
      if (now - pointer.lastMovedAt > 2800) {
        pointer.targetX =
          width * 0.5 + Math.cos(now * 0.00042) * width * 0.18;
        pointer.targetY =
          height * 0.42 + Math.sin(now * 0.00055) * height * 0.14;
      }

      pointer.x += (pointer.targetX - pointer.x) * 0.075;
      pointer.y += (pointer.targetY - pointer.y) * 0.075;

      const normX = (pointer.x / Math.max(1, width) - 0.5) * 2;
      const normY = (pointer.y / Math.max(1, height) - 0.5) * 2;

      ctx.clearRect(0, 0, width, height);

      // Soft aurora spotlight following pointer
      const spotRadius = Math.max(260, Math.min(width, height) * 0.48) * (1 + s.pulse * 0.18);
      const spotAlpha = 0.16 + s.pulse * 0.12;
      const grad = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        spotRadius
      );
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${spotAlpha})`);
      grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${spotAlpha * 0.38})`);
      grad.addColorStop(1, "rgba(7, 4, 13, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Update & draw ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 4.2;
        rp.alpha *= 0.955;
        if (rp.alpha < 0.015 || rp.radius > rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rp.rgb[0]}, ${rp.rgb[1]}, ${rp.rgb[2]}, ${rp.alpha})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Update particles + compute parallax screen positions
      const screenPos: Array<{ x: number; y: number; p: Particle }> = [];
      const attractRadius = 210;
      const repelRadius = 56;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        const px = p.x - normX * 18 * p.depth;
        const py = p.y - normY * 14 * p.depth - (scrollY * 0.06 * p.depth) % height;

        const dx = pointer.x - px;
        const dy = pointer.y - py;
        const dist = Math.hypot(dx, dy);

        if (dist > repelRadius && dist < attractRadius) {
          const force = ((attractRadius - dist) / attractRadius) * 0.018 * p.depth;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        } else if (dist > 1 && dist <= repelRadius) {
          const push = ((repelRadius - dist) / repelRadius) * 0.065;
          p.vx -= (dx / dist) * push;
          p.vy -= (dy / dist) * push;
        }

        // Ripple push
        for (const rp of ripples) {
          const rdx = px - rp.x;
          const rdy = py - rp.y;
          const rdist = Math.hypot(rdx, rdy);
          if (Math.abs(rdist - rp.radius) < 28 && rdist > 1) {
            p.vx += (rdx / rdist) * 0.14;
            p.vy += (rdy / rdist) * 0.14;
          }
        }

        // Gentle velocity damping
        p.vx *= 0.985;
        p.vy *= 0.985;

        screenPos.push({ x: px, y: py, p });
      }

      // Constellation lines between nearby particles
      const maxLinkDist = width < 640 ? 110 : 145;
      ctx.lineWidth = 0.8;
      for (let i = 0; i < screenPos.length; i++) {
        const a = screenPos[i];
        for (let j = i + 1; j < screenPos.length; j++) {
          const bPt = screenPos[j];
          const d = Math.hypot(a.x - bPt.x, a.y - bPt.y);
          if (d < maxLinkDist) {
            const lineAlpha = (1 - d / maxLinkDist) * 0.16 * Math.min(a.p.depth, bPt.p.depth);
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${lineAlpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(bPt.x, bPt.y);
            ctx.stroke();
          }
        }
      }

      // Draw particles
      for (const { x, y, p } of screenPos) {
        const alpha = p.baseAlpha + s.pulse * 0.2;
        ctx.fillStyle = `rgba(${Math.min(255, r + 40)}, ${Math.min(
          255,
          g + 40
        )}, ${Math.min(255, b + 35)}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (!paused) {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [disableCanvas]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07040d]"
    >
      {/* Layer 1: Deep violet ambient gradient field */}
      <div className="violet-field-orb absolute -top-44 -left-36 h-[38rem] w-[38rem] rounded-full bg-[#4c1d95]/[0.24] blur-[130px]" />
      <div className="violet-field-orb absolute -bottom-48 -right-32 h-[36rem] w-[36rem] rounded-full bg-[#7c3aed]/[0.16] blur-[140px]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(167,139,250,0.06),transparent_60%)]" />

      {/* Layers 2 & 3: Interactive spotlight, parallax constellations, and ripples */}
      {!disableCanvas && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
