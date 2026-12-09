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

  const handleSubmit = (input: EventInput) => {
    void startRun(input);
  };

  const handleRetry = () => {
    if (state.input) {
      void startRun(state.input);
    }
  };

  return (
    <AppShell>
      <div className="flex flex-1 flex-col justify-center gap-6">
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

        {hasRun && (
          <AgentStage
            state={state}
            onStop={stopRun}
            onRetry={handleRetry}
          />
        )}

        {state.status === "completed" && state.finalResult && state.input && (
          <ResultView
            input={state.input}
            result={state.finalResult}
            trackedIssues={state.trackedIssues}
            checkedIds={state.checkedIds}
            onToggleChecklistItem={toggleChecklistItem}
            onReset={resetRun}
          />
        )}
      </div>
    </AppShell>
  );
}
