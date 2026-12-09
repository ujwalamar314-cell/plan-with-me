"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import type { AgentName } from "@/lib/schemas";
import { LivingBackground } from "./LivingBackground";
import { Logo } from "./Logo";
import type { RunStatus } from "./usePlanRun";

export interface AppShellProps {
  children: ReactNode;
  headerAction?: ReactNode;
  activeAgent?: AgentName | null;
  status?: RunStatus;
  transitionKey?: number;
  isReturnPass?: boolean;
}

export function AppShell({
  children,
  headerAction,
  activeAgent = null,
  status = "idle",
  transitionKey = 0,
  isReturnPass = false,
}: AppShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh flex flex-col overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-sm)] focus:bg-[#6d28d9] focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
        >
          Skip to content
        </a>

        <LivingBackground
          activeAgent={activeAgent}
          status={status}
          transitionKey={transitionKey}
          isReturnPass={isReturnPass}
        />

        {/* Minimal royal header */}
        <header className="sticky top-0 z-30 border-b border-violet-300/12 bg-[#07040d]/72 backdrop-blur-xl">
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
