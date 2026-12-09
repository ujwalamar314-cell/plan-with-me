import type {
  CritiqueIssue,
  EventInput,
  Plan,
  ValidatorCheck,
} from "../schemas";
import { validateBudget } from "./budget";
import { validateSchedule } from "./schedule";
import { validateChecklist } from "./checklist";
import { validateCrossChecks } from "./cross-checks";

export interface PlanValidationResult {
  passed: boolean;
  issues: CritiqueIssue[];
  checks: ValidatorCheck[];
}

export function validatePlan(
  plan: Plan,
  input: EventInput
): PlanValidationResult {
  const budgetIssues = validateBudget(plan.budget, input);
  const scheduleIssues = validateSchedule(plan.schedule, input);
  const checklistIssues = validateChecklist(plan);
  const crossIssues = validateCrossChecks(plan, input);

  const issues = [
    ...budgetIssues,
    ...scheduleIssues,
    ...checklistIssues,
    ...crossIssues,
  ];

  const checks: ValidatorCheck[] = [
    {
      name: "Budget",
      passed: budgetIssues.length === 0,
      issueCount: budgetIssues.length,
    },
    {
      name: "Schedule",
      passed: scheduleIssues.length === 0,
      issueCount: scheduleIssues.length,
    },
    {
      name: "Checklist",
      passed: checklistIssues.length === 0,
      issueCount: checklistIssues.length,
    },
    {
      name: "Cross-checks",
      passed: crossIssues.length === 0,
      issueCount: crossIssues.length,
    },
  ];

  const hasBlocking = issues.some(
    (issue) => issue.severity === "critical" || issue.severity === "major"
  );

  return {
    passed: !hasBlocking,
    issues,
    checks,
  };
}

export {
  validateBudget,
  validateSchedule,
  validateChecklist,
  validateCrossChecks,
};
