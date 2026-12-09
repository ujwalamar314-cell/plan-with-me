"use client";

import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import type { EventInput } from "@/lib/schemas";
import { AppShell } from "./AppShell";
import { EventInputForm } from "./EventInputForm";
import { AgentStage } from "./AgentStage";
import { usePlanRun } from "./usePlanRun";

const ResultView = dynamic(
  () => import("./ResultView").then((mod) => mod.ResultView),
  { ssr: false }
);

export function PlannerWorkspace() {
  const { state, startRun, stopRun, resetRun, toggleChecklistItem } =
    usePlanRun();
  const hasRun = state.status !== "idle";
  const isCompleted =
    state.status === "completed" &&
    Boolean(state.finalResult) &&
    Boolean(state.input);

  const handleSubmit = (input: EventInput) => {
    void startRun(input);
  };

  const handleRetry = () => {
    if (state.input) {
      void startRun(state.input);
    }
  };

  const isReturnPass = Boolean(
    state.transitionEdge &&
      state.transitionEdge.from === "devils_advocate" &&
      (state.transitionEdge.to === "workhorse" ||
        state.transitionEdge.to === "mastermind")
  );

  return (
    <AppShell
      activeAgent={state.activeAgent}
      status={state.status}
      transitionKey={state.transitionEdge?.key ?? 0}
      isReturnPass={isReturnPass}
    >
      {isCompleted && state.finalResult && state.input ? (
        <ResultView
          input={state.input}
          result={state.finalResult}
          trackedIssues={state.trackedIssues}
          checkedIds={state.checkedIds}
          onToggleChecklistItem={toggleChecklistItem}
          onReset={resetRun}
          compactHeader={
            <EventInputForm
              onSubmit={handleSubmit}
              isSubmitting={false}
              compact
              submittedInput={state.input}
              onEdit={resetRun}
            />
          }
        />
      ) : (
        <div className="flex min-h-dvh flex-col justify-center gap-4 py-14 sm:py-10">
          <AnimatePresence mode="wait">
            <EventInputForm
              key={hasRun ? "compact" : "expanded"}
              onSubmit={handleSubmit}
              isSubmitting={state.status === "running"}
              compact={hasRun}
              submittedInput={state.input}
              onEdit={resetRun}
            />
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {hasRun && (
              <AgentStage
                key="agent-stage"
                state={state}
                onStop={stopRun}
                onRetry={handleRetry}
              />
            )}
          </AnimatePresence>
        </div>
      )}
    </AppShell>
  );
}
