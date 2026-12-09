import { z } from "zod";
import { DeliverableSchema } from "./task-plan";

export const IssueSeveritySchema = z.enum(["critical", "major", "minor"]);

export const CritiqueIssueSchema = z.object({
  id: z.string().min(1),
  severity: IssueSeveritySchema,
  deliverable: DeliverableSchema,
  problem: z.string().min(1),
  fix: z.string().min(1),
});

export const CritiqueVerdictSchema = z.enum(["approve", "revise"]);

export const CritiqueSchema = z.object({
  verdict: CritiqueVerdictSchema,
  issues: z.array(CritiqueIssueSchema),
  taskPlanFlawed: z.boolean().optional(),
});

export type IssueSeverity = z.infer<typeof IssueSeveritySchema>;
export type CritiqueIssue = z.infer<typeof CritiqueIssueSchema>;
export type CritiqueVerdict = z.infer<typeof CritiqueVerdictSchema>;
export type Critique = z.infer<typeof CritiqueSchema>;
