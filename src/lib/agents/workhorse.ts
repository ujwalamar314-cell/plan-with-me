import { generateStructured } from "../llm";
import {
  PlanSchema,
  type CritiqueIssue,
  type EventInput,
  type Plan,
  type TaskPlan,
} from "../schemas";

export const WORKHORSE_SYSTEM_PROMPT = `You are Workhorse, the execution specialist in an event planning team.
Execute every task in the TaskPlan to produce a complete, practical Plan with three consistent parts:
1. "schedule": ordered chronological slots with 24h "HH:MM" startTime and endTime (startTime < endTime), no overlaps, realistic durations and gaps.
2. "budget": "total" must equal the user's exact budget, "currency" must match the user's currency code, every category must have positive amount and percentage, category amounts must sum to the exact budget, percentages must sum to 100, and no single category should exceed 65% when multiple categories exist. Include guest-scaled essentials (venue/seating and food/refreshments when applicable).
3. "checklist": actionable, non-duplicate items with at least one "high" priority item. Link checklist items to schedule slots via "scheduleSlotId" and budget categories via "budgetCategoryId" so EVERY schedule slot and EVERY budget category is covered by at least one checklist item.

When revising a previous draft, fix EVERY listed issue while preserving valid parts.

Return ONLY valid JSON matching this schema:
{
  "schedule": [
    { "id": "s1", "startTime": "HH:MM", "endTime": "HH:MM", "title": "string", "note": "optional string" }
  ],
  "budget": {
    "total": number,
    "currency": "string",
    "categories": [
      { "id": "b1", "name": "string", "amount": number, "percentage": number }
    ]
  },
  "checklist": [
    {
      "id": "c1",
      "text": "string",
      "category": "string",
      "priority": "high" | "medium" | "low",
      "scheduleSlotId": "optional matching schedule slot id",
      "budgetCategoryId": "optional matching budget category id"
    }
  ]
}`;

export interface RunWorkhorseOptions {
  input: EventInput;
  taskPlan: TaskPlan;
  previousPlan?: Plan;
  issues?: CritiqueIssue[];
  timeoutMs?: number;
  signal?: AbortSignal;
}

export async function runWorkhorse(
  options: RunWorkhorseOptions
): Promise<Plan> {
  const { input, taskPlan, previousPlan, issues, timeoutMs, signal } = options;

  const lines = [
    `Event Input: ${JSON.stringify(input)}`,
    `TaskPlan: ${JSON.stringify(taskPlan)}`,
  ];

  if (previousPlan && issues && issues.length > 0) {
    lines.push(
      "",
      `Previous Draft Plan: ${JSON.stringify(previousPlan)}`,
      "",
      `Issues to Fix: ${JSON.stringify(issues)}`,
      "",
      "Fix every listed issue and return the updated complete Plan JSON."
    );
  } else {
    lines.push("", "Produce the complete Plan JSON.");
  }

  return generateStructured({
    systemPrompt: WORKHORSE_SYSTEM_PROMPT,
    userMessage: lines.join("\n"),
    schema: PlanSchema,
    timeoutMs,
    signal,
  });
}
