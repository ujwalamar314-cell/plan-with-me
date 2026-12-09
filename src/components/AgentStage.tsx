"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { AgentName } from "@/lib/schemas";
import {
  AGENT_IDENTITY,
  Badge,
  Button,
  Card,
  IconWrapper,
  MOTION_EASE,
  MOTION_SPRING,
  fadeUpVariants,
} from "./ui";
import type { PlanRunState } from "./usePlanRun";

const AGENT_ORDER: AgentName[] = ["mastermind", "workhorse", "devils_advocate"];

function AgentIcon({ agent }: { agent: AgentName }) {
  switch (agent) {
    case "mastermind":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
      );
    case "workhorse":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
        </svg>
      );
    case "devils_advocate":
      return (
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 4 7v6c0 5 3.5 8.5 8 9 4.5-.5 8-4 8-9V7l-8-4Z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
        </svg>
      );
  }
}

function severityBadgeVariant(severity: "critical" | "major" | "minor") {
  switch (severity) {
    case "critical":
      return "danger" as const;
    case "major":
      return "warning" as const;
    case "minor":
      return "neutral" as const;
  }
}

export interface AgentStageProps {
  state: PlanRunState;
  onStop: () => void;
  onRetry: () => void;
}

export function AgentStage({ state, onStop, onRetry }: AgentStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const {
    status,
    activeAgent,
    currentRound,
    transitionEdge,
    feed,
    validatorChecks,
    trackedIssues,
    error,
  } = state;

  const isForwardPass =
    transitionEdge &&
    ((transitionEdge.from === "mastermind" && transitionEdge.to === "workhorse") ||
      (transitionEdge.from === "workhorse" &&
        transitionEdge.to === "devils_advocate"));

  const isReturnPass =
    transitionEdge &&
    transitionEdge.from === "devils_advocate" &&
    (transitionEdge.to === "workhorse" || transitionEdge.to === "mastermind");

  return (
    <motion.section
      aria-label="Live agent stage"
      aria-busy={status === "running"}
      variants={fadeUpVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-4"
    >
      {/* Top status bar (floating, no box background/border) */}
      <Card tone="floating" className="p-2 sm:p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Badge variant={status === "completed" ? "success" : "primary"}>
              {currentRound > 0 ? `Round ${currentRound}` : "Initializing"}
            </Badge>
            <span aria-live="polite" className="text-xs font-medium text-secondary">
              {status === "running" && activeAgent
                ? `${AGENT_IDENTITY[activeAgent].name} active`
                : status === "completed"
                ? "Plan verified"
                : status === "stopped"
                ? "Run stopped"
                : status === "error"
                ? "Run interrupted"
                : "Starting"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {status === "running" && (
              <Button variant="danger" size="sm" onClick={onStop}>
                Stop
              </Button>
            )}
            {(status === "error" || status === "stopped") && (
              <Button variant="primary" size="sm" onClick={onRetry}>
                Retry
              </Button>
            )}
          </div>
        </div>

        {/* Connected 3-Agent Visual */}
        <div className="relative py-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6 items-center relative">
            {AGENT_ORDER.map((agent, idx) => {
              const id = AGENT_IDENTITY[agent];
              const isActive = activeAgent === agent && status === "running";
              const isReturnTarget =
                isReturnPass && transitionEdge?.to === agent;

              return (
                <div key={agent} className="relative flex items-center">
                  <motion.div
                    aria-label={`${id.name}, ${id.role}: ${isActive ? "active" : "idle"}`}
                    animate={
                      isActive && !prefersReducedMotion
                        ? { scale: [1, 1.02, 1] }
                        : { scale: 1 }
                    }
                    transition={
                      isActive && !prefersReducedMotion
                        ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                        : MOTION_SPRING
                    }
                    style={{
                      boxShadow: isActive
                        ? `0 0 32px -6px ${id.glow}`
                        : undefined,
                      borderColor: isActive ? id.color : undefined,
                    }}
                    className={`relative z-10 flex w-full items-center gap-3 rounded-[var(--radius-lg)] p-4 transition-all duration-200 ${
                      isActive
                        ? "bg-white/[0.05] shadow-[0_0_28px_-6px_rgba(190,24,93,0.45)]"
                        : "bg-transparent"
                    }`}
                  >
                    <IconWrapper tone={agent} size="md">
                      <AgentIcon agent={agent} />
                    </IconWrapper>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-primary">
                          {id.name}
                        </span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full animate-pulse"
                            style={{ backgroundColor: id.color }}
                          />
                        )}
                      </div>
                      <span className="text-xs text-muted">{id.role}</span>
                    </div>
                    {isReturnTarget && (
                      <Badge variant="warning">Revising</Badge>
                    )}
                  </motion.div>

                  {/* Forward connector line (desktop) */}
                  {idx < AGENT_ORDER.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="hidden md:flex absolute -right-6 top-1/2 -translate-y-1/2 w-6 items-center justify-center z-0"
                    >
                      <div className="h-[2px] w-full bg-white/15 relative overflow-hidden rounded-full">
                        {isForwardPass &&
                          transitionEdge?.from === agent &&
                          !prefersReducedMotion && (
                            <motion.div
                              key={transitionEdge.key}
                              initial={{ x: "-100%" }}
                              animate={{ x: "200%" }}
                              transition={{ duration: 0.65, ease: MOTION_EASE }}
                              className="h-full w-1/2 rounded-full"
                              style={{ backgroundColor: id.color }}
                            />
                          )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Return-pass indicator */}
          <AnimatePresence>
            {isReturnPass && status === "running" && (
              <motion.div
                key={`return-${transitionEdge?.key}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.25, ease: MOTION_EASE }}
                className="mt-3 flex items-center justify-center gap-2 text-xs text-rose-300"
              >
                <span aria-hidden="true">↺</span>
                <span>
                  Devil&apos;s Advocate sent work back to{" "}
                  {AGENT_IDENTITY[transitionEdge.to].name}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Validator live indicators */}
        {validatorChecks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
            <span className="text-xs text-muted mr-1">Checks</span>
            {validatorChecks.map((check) => (
              <Badge
                key={check.name}
                variant={check.passed ? "success" : "danger"}
              >
                <span className="sr-only">
                  {check.passed ? "Passed: " : "Failed: "}
                </span>
                <span aria-hidden="true">{check.passed ? "✓" : "!"}</span>
                <span>{check.name}</span>
                {!check.passed && (
                  <span className="tabular-nums">({check.issueCount})</span>
                )}
              </Badge>
            ))}
          </div>
        )}
      </Card>

      {/* Error banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            <span>{error}</span>
            <Button variant="danger" size="sm" onClick={onRetry}>
              Retry
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Issues + Activity Feed */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Devil's Advocate issues */}
        <Card tone="floating" className="p-2 sm:p-3 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Audit Issues
            </h2>
            <span className="tabular-nums text-xs text-muted">
              {trackedIssues.filter((t) => !t.resolved).length} open
            </span>
          </div>

          {trackedIssues.length === 0 ? (
            <p className="text-xs text-muted py-2">
              {status === "running"
                ? "Awaiting audit..."
                : "No issues recorded."}
            </p>
          ) : (
            <ul
              aria-label="Audit issues"
              className="flex flex-col gap-2 max-h-40 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              <AnimatePresence initial={false}>
                {trackedIssues.map(({ issue, resolved }) => (
                  <motion.li
                    key={issue.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: resolved ? 0.55 : 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: MOTION_EASE }}
                    className={`rounded-[var(--radius-md)] px-3 py-2.5 text-xs transition-colors ${
                      resolved
                        ? "bg-white/[0.03]"
                        : "bg-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-1.5">
                        <Badge
                          variant={
                            resolved
                              ? "success"
                              : severityBadgeVariant(issue.severity)
                          }
                        >
                          {resolved ? "Resolved" : issue.severity}
                        </Badge>
                        <span className="tabular-nums text-[11px] text-muted">
                          {issue.deliverable}
                        </span>
                      </div>
                    </div>
                    <p
                      className={`text-secondary ${
                        resolved ? "line-through text-muted" : ""
                      }`}
                    >
                      {issue.problem}
                    </p>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}
        </Card>

        {/* Compact activity feed */}
        <Card tone="floating" className="p-2 sm:p-3 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-secondary">
              Activity
            </h2>
            <span className="tabular-nums text-xs text-muted">
              {feed.length}
            </span>
          </div>

          <ul
            aria-live="polite"
            className="flex flex-col gap-1.5 max-h-40 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <AnimatePresence initial={false}>
              {feed.map((item) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, ease: MOTION_EASE }}
                  className="flex items-baseline gap-2 text-xs"
                >
                  <span className="tabular-nums text-[11px] text-muted shrink-0">
                    R{item.round}
                  </span>
                  <span
                    className="font-medium shrink-0"
                    style={{
                      color: item.agent
                        ? AGENT_IDENTITY[item.agent].color
                        : "var(--text-primary)",
                    }}
                  >
                    {item.agent ? AGENT_IDENTITY[item.agent].name : item.action}
                  </span>
                  <span className="text-secondary truncate">{item.outcome}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </Card>
      </div>
    </motion.section>
  );
}
