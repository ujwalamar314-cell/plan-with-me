import { z } from "zod";

export const TimeStringSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24h HH:MM");

export const ScheduleSlotSchema = z.object({
  id: z.string().min(1),
  startTime: TimeStringSchema,
  endTime: TimeStringSchema,
  title: z.string().min(1),
  note: z.string().optional(),
});

export const ScheduleSchema = z.array(ScheduleSlotSchema);

export const BudgetCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  amount: z.number().finite(),
  percentage: z.number().finite(),
});

export const BudgetSchema = z.object({
  total: z.number().finite().nonnegative(),
  currency: z.string().trim().min(1),
  categories: z.array(BudgetCategorySchema),
});

export const ChecklistPrioritySchema = z.enum(["high", "medium", "low"]);

export const ChecklistItemSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  category: z.string().min(1),
  priority: ChecklistPrioritySchema,
  scheduleSlotId: z.string().optional(),
  budgetCategoryId: z.string().optional(),
});

export const ChecklistSchema = z.array(ChecklistItemSchema);

export const PlanSchema = z.object({
  schedule: ScheduleSchema,
  budget: BudgetSchema,
  checklist: ChecklistSchema,
});

export type ScheduleSlot = z.infer<typeof ScheduleSlotSchema>;
export type Schedule = z.infer<typeof ScheduleSchema>;
export type BudgetCategory = z.infer<typeof BudgetCategorySchema>;
export type Budget = z.infer<typeof BudgetSchema>;
export type ChecklistPriority = z.infer<typeof ChecklistPrioritySchema>;
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;
export type Checklist = z.infer<typeof ChecklistSchema>;
export type Plan = z.infer<typeof PlanSchema>;
