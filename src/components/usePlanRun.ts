"use client";

import { useCallback, useRef, useState } from "react";
import type {
  AgentEvent,
  AgentName,
  Critique,
  CritiqueIssue,
  EventInput,
  FinalResult,
  Plan,
  ValidatorCheck,
} from "@/lib/schemas";

export type RunStatus = "idle" | "running" | "completed" | "error" | "stopped";

export interface FeedItem {
  id: string;
  round: number;
  agent?: AgentName;
  action: string;
  outcome: string;
  timestamp: string;
}

export interface TrackedIssue {
  issue: CritiqueIssue;
  roundFound: number;
  resolved: boolean;
  resolvedRound?: number;
}

export interface TransitionEdge {
  from: AgentName;
  to: AgentName;
  key: number;
}

export interface PlanRunState {
  status: RunStatus;
  input: EventInput | null;
  activeAgent: AgentName | null;
  currentRound: number;
  transitionEdge: TransitionEdge | null;
  feed: FeedItem[];
  validatorChecks: ValidatorCheck[];
  trackedIssues: TrackedIssue[];
  latestDraft: Plan | null;
  latestCritique: Critique | null;
  finalResult: FinalResult | null;
  checkedIds: string[];
  error: string | null;
}

const INITIAL_STATE: PlanRunState = {
  status: "idle",
  input: null,
  activeAgent: null,
  currentRound: 0,
  transitionEdge: null,
  feed: [],
  validatorChecks: [],
  trackedIssues: [],
  latestDraft: null,
  latestCritique: null,
  finalResult: null,
  checkedIds: [],
  error: null,
};

function mergeTrackedIssues(
  existing: TrackedIssue[],
  critique: Critique,
  round: number
): TrackedIssue[] {
  const activeIds = new Set(critique.issues.map((i) => i.id));
  const updated = existing.map((item) => {
    if (!item.resolved && !activeIds.has(item.issue.id)) {
      return { ...item, resolved: true, resolvedRound: round };
    }
    return item;
  });

  const knownIds = new Set(updated.map((item) => item.issue.id));
  for (const issue of critique.issues) {
    if (knownIds.has(issue.id)) {
      const idx = updated.findIndex((t) => t.issue.id === issue.id);
      if (idx !== -1) {
        updated[idx] = {
          ...updated[idx],
          issue,
          resolved: false,
          resolvedRound: undefined,
        };
      }
    } else {
      updated.push({
        issue,
        roundFound: round,
        resolved: false,
      });
    }
  }

  return updated;
}

export function usePlanRun() {
  const [state, setState] = useState<PlanRunState>(INITIAL_STATE);
  const abortRef = useRef<AbortController | null>(null);
  const lastAgentRef = useRef<AgentName | null>(null);
  const edgeCounterRef = useRef(0);
  const eventCounterRef = useRef(0);

  const applyEvent = useCallback((event: AgentEvent) => {
    eventCounterRef.current += 1;
    const itemId = `ev-${eventCounterRef.current}`;

    setState((prev) => {
      switch (event.type) {
        case "run_started": {
          lastAgentRef.current = null;
          return {
            ...prev,
            status: "running",
            currentRound: event.round,
            feed: [
              ...prev.feed,
              {
                id: itemId,
                round: event.round,
                action: "Run started",
                outcome: `${event.input.eventType} (${event.input.guests} guests)`,
                timestamp: event.timestamp,
              },
            ],
          };
        }

        case "agent_started": {
          const from = lastAgentRef.current;
          const to = event.agent;
          let nextEdge = prev.transitionEdge;
          if (from && from !== to) {
            edgeCounterRef.current += 1;
            nextEdge = { from, to, key: edgeCounterRef.current };
          }
          lastAgentRef.current = to;
          return {
            ...prev,
            currentRound: event.round,
            activeAgent: to,
            transitionEdge: nextEdge,
          };
        }

        case "agent_message": {
          return {
            ...prev,
            currentRound: event.round,
            feed: [
              ...prev.feed,
              {
                id: itemId,
                round: event.round,
                agent: event.agent,
                action: "Completed",
                outcome: event.summary,
                timestamp: event.timestamp,
              },
            ],
          };
        }

        case "validator_result": {
          return {
            ...prev,
            currentRound: event.round,
            validatorChecks: event.checks,
            feed: [
              ...prev.feed,
              {
                id: itemId,
                round: event.round,
                action: "Validators",
                outcome: event.passed
                  ? "All checks passed"
                  : `${event.issues.length} issue(s) flagged`,
                timestamp: event.timestamp,
              },
            ],
          };
        }

        case "plan_draft": {
          return {
            ...prev,
            currentRound: event.round,
            latestDraft: event.plan,
          };
        }

        case "critique": {
          return {
            ...prev,
            currentRound: event.round,
            latestCritique: event.critique,
            trackedIssues: mergeTrackedIssues(
              prev.trackedIssues,
              event.critique,
              event.round
            ),
          };
        }

        case "revision_started": {
          return {
            ...prev,
            currentRound: event.round,
            feed: [
              ...prev.feed,
              {
                id: itemId,
                round: event.round,
                agent: "devils_advocate",
                action: "Revision requested",
                outcome: `Sent ${event.issueCount} issue(s) back`,
                timestamp: event.timestamp,
              },
            ],
          };
        }

        case "final_plan": {
          return {
            ...prev,
            status: "completed",
            activeAgent: null,
            currentRound: event.result.rounds,
            finalResult: event.result,
            latestDraft: event.result.plan,
            feed: [
              ...prev.feed,
              {
                id: itemId,
                round: event.round,
                action: "Finished",
                outcome:
                  event.result.unresolvedIssues.length === 0
                    ? "Plan approved"
                    : `Finished with ${event.result.unresolvedIssues.length} unresolved note(s)`,
                timestamp: event.timestamp,
              },
            ],
          };
        }

        case "error": {
          return {
            ...prev,
            status: "error",
            activeAgent: null,
            error: event.message,
            feed: [
              ...prev.feed,
              {
                id: itemId,
                round: event.round,
                action: "Error",
                outcome: event.message,
                timestamp: event.timestamp,
              },
            ],
          };
        }
      }
    });
  }, []);

  const startRun = useCallback(
    async (input: EventInput) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      lastAgentRef.current = null;

      setState({
        ...INITIAL_STATE,
        status: "running",
        input,
        currentRound: 0,
      });

      try {
        const response = await fetch("/api/plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
          signal: controller.signal,
        });

        if (!response.ok) {
          const errBody = (await response.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(errBody?.error || `Request failed (${response.status})`);
        }

        if (!response.body) {
          throw new Error("Streaming response unavailable");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let sepIdx: number;
          while ((sepIdx = buffer.indexOf("\n\n")) !== -1) {
            const frame = buffer.slice(0, sepIdx);
            buffer = buffer.slice(sepIdx + 2);
            const dataLine = frame
              .split("\n")
              .find((line) => line.startsWith("data: "));
            if (dataLine) {
              const parsed = JSON.parse(dataLine.slice(6)) as AgentEvent;
              applyEvent(parsed);
            }
          }
        }

        setState((prev) => {
          if (prev.status === "running") {
            return {
              ...prev,
              status: prev.finalResult ? "completed" : "error",
              activeAgent: null,
              error: prev.finalResult
                ? null
                : "Stream ended before a final plan was received.",
            };
          }
          return prev;
        });
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          err instanceof Error ? err.message : "Failed to run planning stream";
        setState((prev) => ({
          ...prev,
          status: "error",
          activeAgent: null,
          error: message,
        }));
      }
    },
    [applyEvent]
  );

  const stopRun = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setState((prev) => ({
      ...prev,
      status: prev.status === "running" ? "stopped" : prev.status,
      activeAgent: null,
    }));
  }, []);

  const resetRun = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    lastAgentRef.current = null;
    setState(INITIAL_STATE);
  }, []);

  const toggleChecklistItem = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.checkedIds.includes(id);
      return {
        ...prev,
        checkedIds: exists
          ? prev.checkedIds.filter((item) => item !== id)
          : [...prev.checkedIds, id],
      };
    });
  }, []);

  return {
    state,
    startRun,
    stopRun,
    resetRun,
    toggleChecklistItem,
  };
}
