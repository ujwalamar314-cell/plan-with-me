import {
  runDevilsAdvocate,
  runMastermind,
  runWorkhorse,
} from "../agents";
import type {
  AgentEvent,
  Critique,
  CritiqueIssue,
  EventInput,
  FinalResult,
  Plan,
  TaskPlan,
} from "../schemas";
import { validatePlan } from "../validators";

export const DEFAULT_MAX_REVISION_ROUNDS = 3;
export const DEFAULT_TIME_BUDGET_MS = 50_000;
const MIN_REMAINING_MS_FOR_REVISION = 10_000;

export interface RunPlanningOptions {
  input: EventInput;
  onEvent?: (event: AgentEvent) => void;
  maxRevisionRounds?: number;
  timeBudgetMs?: number;
  signal?: AbortSignal;
}

function nowIso(): string {
  return new Date().toISOString();
}

export async function runPlanningLoop(
  options: RunPlanningOptions
): Promise<FinalResult> {
  const {
    input,
    onEvent,
    maxRevisionRounds = DEFAULT_MAX_REVISION_ROUNDS,
    timeBudgetMs = DEFAULT_TIME_BUDGET_MS,
    signal,
  } = options;

  const startedAt = Date.now();
  const emit = (event: AgentEvent) => {
    onEvent?.(event);
  };

  let round = 0;

  try {
    emit({
      type: "run_started",
      timestamp: nowIso(),
      round: 0,
      input,
    });

    round = 1;

    emit({
      type: "agent_started",
      timestamp: nowIso(),
      round,
      agent: "mastermind",
    });

    let taskPlan: TaskPlan = await runMastermind({ input, signal });

    emit({
      type: "agent_message",
      timestamp: nowIso(),
      round,
      agent: "mastermind",
      summary: `Planned ${taskPlan.tasks.length} tasks across schedule, budget, and checklist.`,
    });

    emit({
      type: "agent_started",
      timestamp: nowIso(),
      round,
      agent: "workhorse",
    });

    let plan: Plan = await runWorkhorse({ input, taskPlan, signal });

    emit({
      type: "agent_message",
      timestamp: nowIso(),
      round,
      agent: "workhorse",
      summary: `Drafted ${plan.schedule.length} slots, ${plan.budget.categories.length} budget categories, and ${plan.checklist.length} tasks.`,
    });

    emit({
      type: "plan_draft",
      timestamp: nowIso(),
      round,
      plan,
    });

    const critiques: Critique[] = [];
    let unresolvedIssues: CritiqueIssue[] = [];
    let revisionCount = 0;

    while (true) {
      const validation = validatePlan(plan, input);

      emit({
        type: "validator_result",
        timestamp: nowIso(),
        round,
        passed: validation.passed,
        issues: validation.issues,
        checks: validation.checks,
      });

      emit({
        type: "agent_started",
        timestamp: nowIso(),
        round,
        agent: "devils_advocate",
      });

      const critique = await runDevilsAdvocate({
        input,
        plan,
        validatorIssues: validation.issues,
        round,
        signal,
      });

      critiques.push(critique);

      emit({
        type: "critique",
        timestamp: nowIso(),
        round,
        critique,
      });

      const blockingIssues = critique.issues.filter(
        (issue) => issue.severity === "critical" || issue.severity === "major"
      );

      const approved =
        critique.verdict === "approve" &&
        validation.passed &&
        blockingIssues.length === 0;

      emit({
        type: "agent_message",
        timestamp: nowIso(),
        round,
        agent: "devils_advocate",
        summary: approved
          ? "Approved plan with no critical or major issues."
          : `Found ${critique.issues.length} issue(s); requesting revision.`,
      });

      if (approved) {
        unresolvedIssues = [];
        break;
      }

      const elapsedMs = Date.now() - startedAt;
      const remainingMs = timeBudgetMs - elapsedMs;

      if (
        revisionCount >= maxRevisionRounds ||
        remainingMs < MIN_REMAINING_MS_FOR_REVISION ||
        signal?.aborted
      ) {
        unresolvedIssues = critique.issues;
        break;
      }

      revisionCount += 1;
      round += 1;

      emit({
        type: "revision_started",
        timestamp: nowIso(),
        round,
        issueCount: critique.issues.length,
      });

      if (critique.taskPlanFlawed) {
        emit({
          type: "agent_started",
          timestamp: nowIso(),
          round,
          agent: "mastermind",
        });

        taskPlan = await runMastermind({
          input,
          previousTaskPlan: taskPlan,
          issues: critique.issues,
          signal,
        });

        emit({
          type: "agent_message",
          timestamp: nowIso(),
          round,
          agent: "mastermind",
          summary: `Revised task plan (${taskPlan.tasks.length} tasks).`,
        });
      }

      emit({
        type: "agent_started",
        timestamp: nowIso(),
        round,
        agent: "workhorse",
      });

      plan = await runWorkhorse({
        input,
        taskPlan,
        previousPlan: plan,
        issues: critique.issues,
        signal,
      });

      emit({
        type: "agent_message",
        timestamp: nowIso(),
        round,
        agent: "workhorse",
        summary: `Revised plan addressing ${critique.issues.length} issue(s).`,
      });

      emit({
        type: "plan_draft",
        timestamp: nowIso(),
        round,
        plan,
      });
    }

    const result: FinalResult = {
      plan,
      rounds: round,
      critiques,
      unresolvedIssues,
    };

    emit({
      type: "final_plan",
      timestamp: nowIso(),
      round,
      result,
    });

    return result;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unexpected planning failure";
    emit({
      type: "error",
      timestamp: nowIso(),
      round,
      message,
    });
    throw err;
  }
}
