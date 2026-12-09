import type { Budget, CritiqueIssue, EventInput } from "../schemas";

const MAX_SINGLE_CATEGORY_SHARE = 0.65;
const AMOUNT_TOLERANCE = 1;
const PERCENT_TOLERANCE = 1;

export function validateBudget(
  budget: Budget,
  input: EventInput
): CritiqueIssue[] {
  const issues: CritiqueIssue[] = [];

  if (budget.categories.length === 0) {
    return issues;
  }

  if (budget.currency.toUpperCase() !== input.currency.toUpperCase()) {
    issues.push({
      id: "budget-currency-mismatch",
      severity: "major",
      deliverable: "budget",
      problem: `Budget currency (${budget.currency}) does not match requested currency (${input.currency}).`,
      fix: `Set budget.currency to ${input.currency} and express all amounts in ${input.currency}.`,
    });
  }

  if (Math.abs(budget.total - input.budget) > AMOUNT_TOLERANCE) {
    issues.push({
      id: "budget-total-mismatch",
      severity: "critical",
      deliverable: "budget",
      problem: `Budget total (${budget.total}) does not match user budget (${input.budget}).`,
      fix: `Set budget.total to ${input.budget}.`,
    });
  }

  let amountSum = 0;
  let percentageSum = 0;

  for (const cat of budget.categories) {
    amountSum += cat.amount;
    percentageSum += cat.percentage;

    if (cat.amount <= 0) {
      issues.push({
        id: `budget-nonpositive-amount-${cat.id}`,
        severity: "critical",
        deliverable: "budget",
        problem: `Budget category "${cat.name}" has non-positive amount (${cat.amount}).`,
        fix: `Assign a positive amount to "${cat.name}" or remove the category.`,
      });
    }

    if (cat.percentage <= 0) {
      issues.push({
        id: `budget-nonpositive-pct-${cat.id}`,
        severity: "critical",
        deliverable: "budget",
        problem: `Budget category "${cat.name}" has non-positive percentage (${cat.percentage}%).`,
        fix: `Assign a positive percentage to "${cat.name}" or remove the category.`,
      });
    }

    if (
      budget.categories.length >= 2 &&
      input.budget > 0 &&
      cat.amount / input.budget > MAX_SINGLE_CATEGORY_SHARE
    ) {
      const share = Math.round((cat.amount / input.budget) * 100);
      issues.push({
        id: `budget-dominant-category-${cat.id}`,
        severity: "major",
        deliverable: "budget",
        problem: `Category "${cat.name}" takes ${share}% of the total budget, leaving too little for other essentials.`,
        fix: `Reduce "${cat.name}" below ${Math.round(MAX_SINGLE_CATEGORY_SHARE * 100)}% and redistribute across other categories.`,
      });
    }
  }

  if (Math.abs(amountSum - input.budget) > AMOUNT_TOLERANCE) {
    issues.push({
      id: "budget-sum-mismatch",
      severity: "critical",
      deliverable: "budget",
      problem: `Category amounts sum to ${amountSum.toFixed(2)} instead of ${input.budget}.`,
      fix: `Adjust category amounts so they sum exactly to ${input.budget}.`,
    });
  }

  if (Math.abs(percentageSum - 100) > PERCENT_TOLERANCE) {
    issues.push({
      id: "budget-percentage-sum-mismatch",
      severity: "major",
      deliverable: "budget",
      problem: `Category percentages sum to ${percentageSum.toFixed(1)}% instead of 100%.`,
      fix: "Adjust category percentages so they sum to 100.",
    });
  }

  return issues;
}
