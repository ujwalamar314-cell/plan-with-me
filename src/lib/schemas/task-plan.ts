import { z } from "zod";

export const DeliverableSchema = z.enum(["schedule", "budget", "checklist"]);

export const TaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  instruction: z.string().min(1),
  deliverable: DeliverableSchema,
});

export const TaskPlanSchema = z.object({
  tasks: z.array(TaskSchema).min(1),
});

export type Deliverable = z.infer<typeof DeliverableSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type TaskPlan = z.infer<typeof TaskPlanSchema>;
