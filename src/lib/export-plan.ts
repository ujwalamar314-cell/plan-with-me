import type { EventInput, FinalResult } from "./schemas";

export function formatPlanAsMarkdown(
  input: EventInput,
  result: FinalResult
): string {
  const { plan, rounds, unresolvedIssues } = result;
  const lines: string[] = [
    `# ${input.eventType}`,
    ``,
    `- **Date:** ${input.date}`,
    `- **Guests:** ${input.guests}`,
    `- **Budget:** ${input.budget.toLocaleString()} ${input.currency}`,
    `- **Review:** ${rounds} round(s), ${
      unresolvedIssues.length === 0
        ? "Approved"
        : `${unresolvedIssues.length} unresolved note(s)`
    }`,
    ``,
    `## Schedule`,
    ``,
  ];

  for (const slot of plan.schedule) {
    lines.push(
      `- **${slot.startTime}–${slot.endTime}** — ${slot.title}${
        slot.note ? ` _(${slot.note})_` : ""
      }`
    );
  }

  lines.push(``, `## Budget (${plan.budget.currency})`, ``);
  for (const cat of plan.budget.categories) {
    lines.push(
      `- **${cat.name}:** ${cat.amount.toLocaleString()} ${plan.budget.currency} (${cat.percentage}%)`
    );
  }
  const allocated = plan.budget.categories.reduce((acc, c) => acc + c.amount, 0);
  lines.push(
    `- **Total Allocated:** ${allocated.toLocaleString()} / ${plan.budget.total.toLocaleString()} ${plan.budget.currency}`
  );

  lines.push(``, `## Checklist`, ``);
  for (const item of plan.checklist) {
    lines.push(
      `- [ ] [${item.priority.toUpperCase()}] (${item.category}) ${item.text}`
    );
  }

  if (unresolvedIssues.length > 0) {
    lines.push(``, `## Unresolved Audit Notes`, ``);
    for (const issue of unresolvedIssues) {
      lines.push(
        `- [${issue.severity.toUpperCase()} / ${issue.deliverable}] ${issue.problem} — Fix: ${issue.fix}`
      );
    }
  }

  return lines.join("\n");
}
