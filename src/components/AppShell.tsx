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
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[var(--radius-sm)] focus:bg-[#881337] focus:px-3 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
        >
          Skip to content
        </a>

        <LivingBackground
          activeAgent={activeAgent}
          status={status}
          transitionKey={transitionKey}
          isReturnPass={isReturnPass}
        />

        {/* Floating icon-only header positioned symmetrically in left/top margin */}
        <header className="pointer-events-none fixed top-0 left-0 right-0 z-30">
          <div className="flex items-center justify-between pt-5 pl-5 pr-5 sm:pt-7 sm:pl-9 sm:pr-8 lg:pt-8 lg:pl-12">
            <div className="pointer-events-auto">
              <Logo size={36} showWordmark={false} />
            </div>
            {headerAction ? (
              <div className="pointer-events-auto">{headerAction}</div>
            ) : null}
          </div>
        </header>

        {/* Main stage */}
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 sm:px-6 focus:outline-none"
        >
          {children}
        </main>
      </div>
    </MotionConfig>
  );
}
