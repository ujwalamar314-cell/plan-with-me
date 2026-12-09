import { z } from "zod";

function isValidTodayOrFutureDate(value: string): boolean {
  const parts = value.split("-").map(Number);
  if (parts.length !== 3) return false;
  const [year, month, day] = parts;
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return false;
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return parsed >= today;
}

export const EventInputSchema = z.object({
  eventType: z
    .string({ error: "Enter event type" })
    .trim()
    .min(1, "Enter event type")
    .max(120, "Keep under 120 chars"),
  date: z
    .string({ error: "Select a date" })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
    .refine(isValidTodayOrFutureDate, "Date cannot be in the past"),
  budget: z
    .number({ error: "Enter a budget" })
    .finite("Invalid budget")
    .positive("Budget must be positive"),
  currency: z
    .string({ error: "Select currency" })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use 3-letter currency code"),
  guests: z
    .number({ error: "Enter guest count" })
    .int("Whole number required")
    .positive("At least 1 guest"),
});

export type EventInput = z.infer<typeof EventInputSchema>;
