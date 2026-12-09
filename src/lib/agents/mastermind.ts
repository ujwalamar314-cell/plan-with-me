import { generateStructured } from "../llm";
import {
  TaskPlanSchema,
  type CritiqueIssue,
  type EventInput,
  type TaskPlan,
} from "../schemas";

export const MASTERMIND_SYSTEM_PROMPT = `You are Mastermind, the lead event planning strategist.
Break the event planning request into clear, actionable tasks for Workhorse.
Each task must feed exactly one deliverable: "schedule", "budget", or "checklist".
Tailor tasks to the event type, calendar date (weekday, season, lead time), guest count, and budget size.
Ensure all three deliverables are covered with concrete, non-generic instructions.
When revising an existing task plan due to critique issues, fix the structural gaps while keeping sound tasks intact.

Return ONLY valid JSON matching this schema:
{
  "tasks": [
    {
      "id": "string (e.g. t1)",
      "title": "string",
      "instruction": "string",
      "deliverable": "schedule" | "budget" | "checklist"
    }
  ]
}`;

function describeDateContext(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const eventDate = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysAway = Math.round(
    (eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  const weekday = eventDate.toLocaleDateString("en-US", { weekday: "long" });
  return `${dateStr} (${weekday}, ${daysAway} days from today)`;
}

export interface RunMastermindOptions {
  input: EventInput;
  previousTaskPlan?: TaskPlan;
  issues?: CritiqueIssue[];
  timeoutMs?: number;
  signal?: AbortSignal;
}

export async function runMastermind(
  options: RunMastermindOptions
): Promise<TaskPlan> {
  const { input, previousTaskPlan, issues, timeoutMs, signal } = options;

  const lines = [
    `Event Type: ${input.eventType}`,
    `Date: ${describeDateContext(input.date)}`,
    `Budget: ${input.budget} ${input.currency}`,
    `Guests: ${input.guests}`,
  ];

  if (previousTaskPlan && issues && issues.length > 0) {
    lines.push(
      "",
      "Previous TaskPlan:",
      JSON.stringify(previousTaskPlan),
      "",
      "Critique issues indicating the task plan needs adjustment:",
      JSON.stringify(issues),
      "",
      "Revise the TaskPlan to resolve these structural issues."
    );
  } else {
    lines.push("", "Create the TaskPlan for Workhorse.");
  }

  return generateStructured({
    systemPrompt: MASTERMIND_SYSTEM_PROMPT,
    userMessage: lines.join("\n"),
    schema: TaskPlanSchema,
    timeoutMs,
    signal,
  });
}
