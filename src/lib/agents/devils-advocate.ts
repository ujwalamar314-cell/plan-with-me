import { generateStructured } from "../llm";
import {
  CritiqueSchema,
  type Critique,
  type CritiqueIssue,
  type EventInput,
  type Plan,
} from "../schemas";

export const DEVILS_ADVOCATE_SYSTEM_PROMPT = `You are Devil's Advocate, an adversarial, detail-oriented event risk auditor.
Inspect the Plan against the EventInput and the hard evidence from deterministic validators.
Check specifically for:
- Overspending, unrealistic per-guest costs, or missing cost items
- Clashing, rushed, or impossible timings and setup/teardown gaps
- Forgotten logistics, safety, permits, weather/power backup, or accessibility concerns
- Mismatches with guest count or event date (season, weekday, lead time)

Rules:
- You MUST include every validator issue provided (they are facts, not opinions) and add your own concrete risks.
- Do NOT rubber-stamp. In round 1, find at least one real, actionable issue unless the plan is demonstrably flawless against both validators and your own audit.
- Set "verdict" to "approve" ONLY when zero "critical" or "major" issues remain. Otherwise set "verdict" to "revise".
- Set "taskPlanFlawed" to true only if the underlying task breakdown itself is missing major areas and Mastermind must re-plan.

Return ONLY valid JSON matching this schema:
{
  "verdict": "approve" | "revise",
  "taskPlanFlawed": false,
  "issues": [
    {
      "id": "string",
      "severity": "critical" | "major" | "minor",
      "deliverable": "schedule" | "budget" | "checklist",
      "problem": "string",
      "fix": "string"
    }
  ]
}`;

export interface RunDevilsAdvocateOptions {
  input: EventInput;
  plan: Plan;
  validatorIssues: CritiqueIssue[];
  round: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export async function runDevilsAdvocate(
  options: RunDevilsAdvocateOptions
): Promise<Critique> {
  const { input, plan, validatorIssues, round, timeoutMs, signal } = options;

  const userMessage = [
    `Round: ${round}`,
    `Event Input: ${JSON.stringify(input)}`,
    `Plan: ${JSON.stringify(plan)}`,
    `Deterministic Validator Issues (mandatory facts to include): ${JSON.stringify(
      validatorIssues
    )}`,
    "",
    "Audit this plan and return the Critique JSON.",
  ].join("\n");

  const critique = await generateStructured({
    systemPrompt: DEVILS_ADVOCATE_SYSTEM_PROMPT,
    userMessage,
    schema: CritiqueSchema,
    timeoutMs,
    signal,
  });

  // Guarantee all deterministic validator issues are preserved even if omitted by the model
  const existingIds = new Set(critique.issues.map((i) => i.id));
  const mergedIssues = [...critique.issues];
  for (const vIssue of validatorIssues) {
    if (!existingIds.has(vIssue.id)) {
      mergedIssues.push(vIssue);
    }
  }

  const hasBlocking = mergedIssues.some(
    (i) => i.severity === "critical" || i.severity === "major"
  );

  return {
    ...critique,
    issues: mergedIssues,
    verdict: hasBlocking ? "revise" : critique.verdict,
  };
}
