import type { CritiqueIssue, EventInput, Plan } from "../schemas";

const VENUE_SEATING_PATTERN =
  /venue|hall|room|space|location|seat|chair|table|tent|stage|auditorium|setup/i;
const FOOD_CATERING_PATTERN =
  /food|cater|meal|lunch|dinner|breakfast|snack|refreshment|drink|beverage|cake|coffee|tea|water/i;

export function validateCrossChecks(
  plan: Plan,
  input: EventInput
): CritiqueIssue[] {
  const issues: CritiqueIssue[] = [];

  if (plan.schedule.length === 0) {
    issues.push({
      id: "cross-empty-schedule",
      severity: "critical",
      deliverable: "schedule",
      problem: "Schedule is empty.",
      fix: "Add ordered time slots covering the event.",
    });
  }

  if (plan.budget.categories.length === 0) {
    issues.push({
      id: "cross-empty-budget",
      severity: "critical",
      deliverable: "budget",
      problem: "Budget has no categories.",
      fix: "Split the budget across concrete expense categories.",
    });
  }

  if (plan.checklist.length === 0) {
    issues.push({
      id: "cross-empty-checklist",
      severity: "critical",
      deliverable: "checklist",
      problem: "Checklist is empty.",
      fix: "Add actionable checklist items linked to schedule slots and budget categories.",
    });
  }

  const slotIds = new Set(plan.schedule.map((s) => s.id));
  const budgetIds = new Set(plan.budget.categories.map((c) => c.id));

  for (const item of plan.checklist) {
    if (item.scheduleSlotId && !slotIds.has(item.scheduleSlotId)) {
      issues.push({
        id: `cross-dangling-slot-link-${item.id}`,
        severity: "minor",
        deliverable: "checklist",
        problem: `Checklist item "${item.text}" references unknown scheduleSlotId "${item.scheduleSlotId}".`,
        fix: "Link to an existing schedule slot id or remove the invalid reference.",
      });
    }
    if (item.budgetCategoryId && !budgetIds.has(item.budgetCategoryId)) {
      issues.push({
        id: `cross-dangling-budget-link-${item.id}`,
        severity: "minor",
        deliverable: "checklist",
        problem: `Checklist item "${item.text}" references unknown budgetCategoryId "${item.budgetCategoryId}".`,
        fix: "Link to an existing budget category id or remove the invalid reference.",
      });
    }
  }

  if (input.guests >= 5) {
    const budgetText = plan.budget.categories.map((c) => c.name).join(" ");
    const checklistText = plan.checklist
      .map((c) => `${c.category} ${c.text}`)
      .join(" ");
    const combinedText = `${budgetText} ${checklistText}`;

    if (!VENUE_SEATING_PATTERN.test(combinedText)) {
      issues.push({
        id: "cross-missing-venue-seating",
        severity: "major",
        deliverable: "budget",
        problem: `Plan for ${input.guests} guests lacks any venue or seating line item or checklist task.`,
        fix: "Include venue/seating capacity planning in budget categories and checklist items.",
      });
    }

    if (!FOOD_CATERING_PATTERN.test(combinedText)) {
      issues.push({
        id: "cross-missing-food-catering",
        severity: "major",
        deliverable: "budget",
        problem: `Plan for ${input.guests} guests lacks any food, catering, or refreshment allocation or checklist task.`,
        fix: "Include food/refreshment planning scaled to guest count in budget and checklist.",
      });
    }
  }

  return issues;
}
