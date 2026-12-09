import { z } from "zod";
import { EventInputSchema } from "./event-input";
import { PlanSchema } from "./plan";
import { CritiqueIssueSchema, CritiqueSchema } from "./critique";

export const AgentNameSchema = z.enum([
  "mastermind",
  "workhorse",
  "devils_advocate",
]);

export const ValidatorCheckSchema = z.object({
  name: z.string().min(1),
  passed: z.boolean(),
  issueCount: z.number().int().nonnegative(),
});

export const FinalResultSchema = z.object({
  plan: PlanSchema,
  rounds: z.number().int().positive(),
  critiques: z.array(CritiqueSchema),
  unresolvedIssues: z.array(CritiqueIssueSchema),
});

const baseEventFields = {
  timestamp: z.string().min(1),
  round: z.number().int().nonnegative(),
};

export const AgentEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("run_started"),
    ...baseEventFields,
    input: EventInputSchema,
  }),
  z.object({
    type: z.literal("agent_started"),
    ...baseEventFields,
    agent: AgentNameSchema,
  }),
  z.object({
    type: z.literal("agent_message"),
    ...baseEventFields,
    agent: AgentNameSchema,
    summary: z.string().min(1),
  }),
  z.object({
    type: z.literal("validator_result"),
    ...baseEventFields,
    passed: z.boolean(),
    issues: z.array(CritiqueIssueSchema),
    checks: z.array(ValidatorCheckSchema),
  }),
  z.object({
    type: z.literal("plan_draft"),
    ...baseEventFields,
    plan: PlanSchema,
  }),
  z.object({
    type: z.literal("critique"),
    ...baseEventFields,
    critique: CritiqueSchema,
  }),
  z.object({
    type: z.literal("revision_started"),
    ...baseEventFields,
    issueCount: z.number().int().nonnegative(),
  }),
  z.object({
    type: z.literal("final_plan"),
    ...baseEventFields,
    result: FinalResultSchema,
  }),
  z.object({
    type: z.literal("error"),
    ...baseEventFields,
    message: z.string().min(1),
  }),
]);

export type AgentName = z.infer<typeof AgentNameSchema>;
export type ValidatorCheck = z.infer<typeof ValidatorCheckSchema>;
export type FinalResult = z.infer<typeof FinalResultSchema>;
export type AgentEvent = z.infer<typeof AgentEventSchema>;
