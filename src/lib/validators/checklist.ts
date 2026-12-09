import type { CritiqueIssue, Plan } from "../schemas";

export function validateChecklist(plan: Plan): CritiqueIssue[] {
  const issues: CritiqueIssue[] = [];
  const { checklist, schedule, budget } = plan;

  if (checklist.length === 0) {
    return issues;
  }

  const seenTexts = new Set<string>();
  let hasHighPriority = false;
  const coveredSlotIds = new Set<string>();
  const coveredBudgetIds = new Set<string>();

  for (const item of checklist) {
    const normalized = item.text.trim().toLowerCase();
    if (seenTexts.has(normalized)) {
      issues.push({
        id: `checklist-duplicate-${item.id}`,
        severity: "major",
        deliverable: "checklist",
        problem: `Duplicate checklist item: "${item.text}".`,
        fix: `Remove or merge the duplicate checklist item "${item.text}".`,
      });
    }
    seenTexts.add(normalized);

    if (item.priority === "high") {
      hasHighPriority = true;
    }

    if (item.scheduleSlotId) {
      coveredSlotIds.add(item.scheduleSlotId);
    }
    if (item.budgetCategoryId) {
      coveredBudgetIds.add(item.budgetCategoryId);
    }
  }

  if (!hasHighPriority) {
    issues.push({
      id: "checklist-no-high-priority",
      severity: "major",
      deliverable: "checklist",
      problem: "Checklist has no high-priority items.",
      fix: "Mark the most critical preparation tasks as priority \"high\".",
    });
  }

  for (const slot of schedule) {
    const titleLower = slot.title.toLowerCase();
    const explicitlyMentioned = checklist.some((item) =>
      item.text.toLowerCase().includes(titleLower)
    );
    if (!coveredSlotIds.has(slot.id) && !explicitlyMentioned) {
      issues.push({
        id: `checklist-uncovered-slot-${slot.id}`,
        severity: "major",
        deliverable: "checklist",
        problem: `Schedule slot "${slot.title}" (${slot.id}) has no linked or matching checklist item.`,
        fix: `Add a checklist item with scheduleSlotId "${slot.id}" covering preparation for "${slot.title}".`,
      });
    }
  }

  for (const cat of budget.categories) {
    const nameLower = cat.name.toLowerCase();
    const explicitlyMentioned = checklist.some(
      (item) =>
        item.text.toLowerCase().includes(nameLower) ||
        item.category.toLowerCase() === nameLower
    );
    if (!coveredBudgetIds.has(cat.id) && !explicitlyMentioned) {
      issues.push({
        id: `checklist-uncovered-budget-${cat.id}`,
        severity: "major",
        deliverable: "checklist",
        problem: `Budget category "${cat.name}" (${cat.id}) has no linked or matching checklist item.`,
        fix: `Add a checklist item with budgetCategoryId "${cat.id}" for booking or purchasing "${cat.name}".`,
      });
    }
  }

  return issues;
}
