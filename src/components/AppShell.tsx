"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { Logo } from "./Logo";

export interface AppShellProps {
  children: ReactNode;
  headerAction?: ReactNode;
}

export function AppShell({ children, headerAction }: AppShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh flex flex-col overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-sm)] focus:bg-indigo-600 focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
        >
          Skip to content
        </a>
        {/* Subtle ambient background */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="ambient-orb-a absolute -top-40 -left-32 h-[34rem] w-[34rem] rounded-full bg-indigo-600/[0.14] blur-[120px]" />
          <div className="ambient-orb-b absolute -bottom-44 -right-28 h-[32rem] w-[32rem] rounded-full bg-cyan-500/[0.11] blur-[120px]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.03),transparent_55%)]" />
        </div>

        {/* Minimal header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[var(--bg-canvas)]/75 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
            <Logo size={36} showWordmark />
            {headerAction ? <div>{headerAction}</div> : null}
          </div>
        </header>

        {/* Main stage */}
        <main
          id="main-content"
          className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10"
        >
          {children}
        </main>
      </div>
    </MotionConfig>
  );
}
