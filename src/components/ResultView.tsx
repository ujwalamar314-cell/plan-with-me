"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { formatPlanAsMarkdown } from "@/lib/export-plan";
import type { EventInput, FinalResult } from "@/lib/schemas";
import {
  AnimatedNumber,
  Badge,
  Button,
  Card,
  MOTION_EASE,
  MOTION_SPRING,
  fadeUpVariants,
  staggerContainerVariants,
} from "./ui";
import type { TrackedIssue } from "./usePlanRun";

const CHART_COLORS = [
  "#8b5cf6",
  "#e879f9",
  "#c084fc",
  "#e11d48",
  "#a78bfa",
  "#d946ef",
  "#7c3aed",
];

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

type LinkFocus =
  | { type: "slot"; id: string }
  | { type: "budget"; id: string }
  | { type: "checklist"; id: string }
  | null;

export interface ResultViewProps {
  input: EventInput;
  result: FinalResult;
  trackedIssues: TrackedIssue[];
  checkedIds: string[];
  onToggleChecklistItem: (id: string) => void;
  onReset: () => void;
}

export function ResultView({
  input,
  result,
  trackedIssues,
  checkedIds,
  onToggleChecklistItem,
  onReset,
}: ResultViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const { plan, rounds, unresolvedIssues } = result;

  const [hoveredFocus, setHoveredFocus] = useState<LinkFocus>(null);
  const [pinnedFocus, setPinnedFocus] = useState<LinkFocus>(null);
  const [copied, setCopied] = useState(false);

  const activeFocus = hoveredFocus ?? pinnedFocus;

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const togglePin = (next: NonNullable<LinkFocus>) => {
    setPinnedFocus((prev) =>
      prev && prev.type === next.type && prev.id === next.id ? null : next
    );
  };

  // Compute linked IDs across Schedule <-> Budget <-> Checklist
  const linked = useMemo(() => {
    const slots = new Set<string>();
    const budgets = new Set<string>();
    const checklists = new Set<string>();

    if (!activeFocus) {
      return { slots, budgets, checklists, hasFocus: false };
    }

    if (activeFocus.type === "slot") {
      slots.add(activeFocus.id);
      for (const item of plan.checklist) {
        if (item.scheduleSlotId === activeFocus.id) {
          checklists.add(item.id);
          if (item.budgetCategoryId) budgets.add(item.budgetCategoryId);
        }
      }
    } else if (activeFocus.type === "budget") {
      budgets.add(activeFocus.id);
      for (const item of plan.checklist) {
        if (item.budgetCategoryId === activeFocus.id) {
          checklists.add(item.id);
          if (item.scheduleSlotId) slots.add(item.scheduleSlotId);
        }
      }
    } else if (activeFocus.type === "checklist") {
      checklists.add(activeFocus.id);
      const item = plan.checklist.find((c) => c.id === activeFocus.id);
      if (item?.scheduleSlotId) slots.add(item.scheduleSlotId);
      if (item?.budgetCategoryId) budgets.add(item.budgetCategoryId);
    }

    return { slots, budgets, checklists, hasFocus: true };
  }, [activeFocus, plan.checklist]);

  // Schedule slot readiness from linked checklist items
  const slotReadiness = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const slot of plan.schedule) {
      map.set(slot.id, { total: 0, done: 0 });
    }
    for (const item of plan.checklist) {
      if (item.scheduleSlotId && map.has(item.scheduleSlotId)) {
        const entry = map.get(item.scheduleSlotId)!;
        entry.total += 1;
        if (checkedSet.has(item.id)) entry.done += 1;
      }
    }
    return map;
  }, [plan.schedule, plan.checklist, checkedSet]);

  const issuesFixedCount = useMemo(
    () => trackedIssues.filter((t) => t.resolved).length,
    [trackedIssues]
  );

  const allocatedBudget = useMemo(
    () => plan.budget.categories.reduce((sum, c) => sum + c.amount, 0),
    [plan.budget.categories]
  );
  const remainingBudget = input.budget - allocatedBudget;

  const groupedChecklist = useMemo(() => {
    const groups = new Map<string, typeof plan.checklist>();
    const sorted = [...plan.checklist].sort(
      (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    );
    for (const item of sorted) {
      const list = groups.get(item.category) ?? [];
      list.push(item);
      groups.set(item.category, list);
    }
    return Array.from(groups.entries());
  }, [plan]);

  const completedChecklistCount = useMemo(
    () => plan.checklist.filter((item) => checkedSet.has(item.id)).length,
    [plan.checklist, checkedSet]
  );
  const checklistProgress =
    plan.checklist.length > 0
      ? Math.round((completedChecklistCount / plan.checklist.length) * 100)
      : 0;

  const donutRadius = 56;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutSegments = useMemo(() => {
    const totalPct = plan.budget.categories.reduce(
      (sum, c) => sum + Math.max(0, c.percentage),
      0
    );
    const scale = totalPct > 0 ? 100 / totalPct : 1;
    return plan.budget.categories.reduce<
      Array<{
        cat: (typeof plan.budget.categories)[number];
        color: string;
        length: number;
        offset: number;
      }>
    >((acc, cat, idx) => {
      const pct = Math.max(0, cat.percentage) * scale;
      const length = (pct / 100) * donutCircumference;
      const prev = acc[acc.length - 1];
      const offset = prev ? prev.offset + prev.length : 0;
      acc.push({
        cat,
        color: CHART_COLORS[idx % CHART_COLORS.length],
        length,
        offset,
      });
      return acc;
    }, []);
  }, [plan, donutCircumference]);

  const activeBudgetCategory = useMemo(() => {
    if (activeFocus?.type === "budget") {
      return plan.budget.categories.find((c) => c.id === activeFocus.id) ?? null;
    }
    const firstLinkedBudgetId = Array.from(linked.budgets)[0];
    if (firstLinkedBudgetId) {
      return (
        plan.budget.categories.find((c) => c.id === firstLinkedBudgetId) ?? null
      );
    }
    return null;
  }, [activeFocus, linked.budgets, plan.budget.categories]);

  const handleCopy = async () => {
    const md = formatPlanAsMarkdown(input, result);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownload = () => {
    const md = formatPlanAsMarkdown(input, result);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const slug =
      input.eventType
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "event";
    const a = document.createElement("a");
    a.href = url;
    a.download = `plan-with-me-${slug}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (checklistProgress / 100) * ringCircumference;

  return (
    <motion.section
      aria-label="Final event plan"
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6 pb-8"
    >
      {/* Devil's Advocate Audit Summary + Actions */}
      <Card tone="elevated" className="p-4 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              variant={unresolvedIssues.length === 0 ? "success" : "warning"}
            >
              Checked by Devil&apos;s Advocate
            </Badge>
            <span className="font-mono text-xs text-secondary">
              {rounds} round{rounds === 1 ? "" : "s"}
            </span>
            <span className="text-muted">·</span>
            <span className="font-mono text-xs text-violet-200">
              {issuesFixedCount} fixed
            </span>
            <span className="text-muted">·</span>
            <span className="font-mono text-xs text-fuchsia-300">
              {completedChecklistCount}/{plan.checklist.length} ready
            </span>
            {unresolvedIssues.length > 0 && (
              <>
                <span className="text-muted">·</span>
                <span className="font-mono text-xs text-rose-300">
                  {unresolvedIssues.length} unresolved
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pinnedFocus && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPinnedFocus(null)}
              >
                Clear highlight
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={handleCopy}>
              {copied ? "Copied" : "Copy plan"}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleDownload}>
              Download .md
            </Button>
            <Button variant="primary" size="sm" onClick={onReset}>
              Plan another event
            </Button>
          </div>
        </div>

        {unresolvedIssues.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2 border-t border-violet-300/10 pt-4">
            {unresolvedIssues.map((issue) => (
              <li
                key={issue.id}
                className="flex flex-wrap items-baseline gap-2 rounded-[var(--radius-sm)] border border-rose-500/30 bg-rose-600/10 px-3 py-2 text-xs"
              >
                <Badge variant="danger">{issue.severity}</Badge>
                <span className="font-mono text-[11px] text-muted">
                  {issue.deliverable}
                </span>
                <span className="text-rose-100">{issue.problem}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Main 3-Section Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. Schedule Timeline */}
        <Card className="p-5 sm:p-6 lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-primary">
              Schedule
            </h2>
            <Badge variant="neutral">{plan.schedule.length} slots</Badge>
          </div>

          <ol className="relative flex flex-col gap-3 border-l border-violet-300/15 pl-5 ml-2">
            {plan.schedule.map((slot) => {
              const isHighlighted = linked.slots.has(slot.id);
              const isDimmed = linked.hasFocus && !isHighlighted;
              const readiness = slotReadiness.get(slot.id);
              const allDone =
                readiness && readiness.total > 0 && readiness.done === readiness.total;

              return (
                <motion.li
                  key={slot.id}
                  variants={fadeUpVariants}
                  className="relative"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[26px] top-3 h-2.5 w-2.5 rounded-full border-2 transition-colors ${
                      allDone
                        ? "border-[#d4af37] bg-violet-400"
                        : isHighlighted
                        ? "border-fuchsia-300 bg-violet-500"
                        : "border-violet-400 bg-[var(--bg-canvas)]"
                    }`}
                  />
                  <button
                    type="button"
                    aria-pressed={
                      pinnedFocus?.type === "slot" && pinnedFocus.id === slot.id
                    }
                    onMouseEnter={() =>
                      setHoveredFocus({ type: "slot", id: slot.id })
                    }
                    onMouseLeave={() => setHoveredFocus(null)}
                    onFocus={() =>
                      setHoveredFocus({ type: "slot", id: slot.id })
                    }
                    onBlur={() => setHoveredFocus(null)}
                    onClick={() => togglePin({ type: "slot", id: slot.id })}
                    className={`w-full text-left rounded-[var(--radius-sm)] border px-3 py-2 transition-all cursor-pointer ${
                      isHighlighted
                        ? "border-violet-400/60 bg-violet-600/18 shadow-[0_0_0_1px_rgba(212,175,55,0.2)]"
                        : "border-transparent hover:border-violet-300/15 hover:bg-violet-400/[0.06]"
                    } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-fuchsia-300">
                        {slot.startTime} – {slot.endTime}
                      </span>
                      {readiness && readiness.total > 0 && (
                        <span
                          className={`font-mono text-[10px] ${
                            allDone ? "text-violet-200" : "text-muted"
                          }`}
                        >
                          {readiness.done}/{readiness.total}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-medium text-primary">
                      {slot.title}
                    </div>
                    {slot.note && (
                      <div className="text-xs text-secondary">{slot.note}</div>
                    )}
                  </button>
                </motion.li>
              );
            })}
          </ol>
        </Card>

        {/* 2. Budget Breakdown */}
        <Card className="p-5 sm:p-6 lg:col-span-7 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-primary">
              Budget
            </h2>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="text-secondary">
                Allocated:{" "}
                <AnimatedNumber
                  value={allocatedBudget}
                  suffix={` ${plan.budget.currency}`}
                  className="text-primary"
                />
              </span>
              <span
                className={
                  Math.abs(remainingBudget) <= 1
                    ? "text-violet-200"
                    : "text-rose-300"
                }
              >
                ({remainingBudget >= 0 ? "+" : ""}
                {remainingBudget.toLocaleString()} remaining)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-[160px_1fr] items-center">
            <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
              <svg
                viewBox="0 0 144 144"
                className="h-40 w-40 -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="72"
                  cy="72"
                  r={donutRadius}
                  fill="none"
                  stroke="rgba(167,139,250,0.1)"
                  strokeWidth="16"
                />
                {donutSegments.map(({ cat, color, length, offset }) => {
                  const isHighlighted = linked.budgets.has(cat.id);
                  const isDimmed = linked.hasFocus && !isHighlighted;
                  return (
                    <motion.circle
                      key={cat.id}
                      cx="72"
                      cy="72"
                      r={donutRadius}
                      fill="none"
                      stroke={color}
                      strokeWidth={isHighlighted ? 20 : 16}
                      strokeOpacity={isDimmed ? 0.35 : 1}
                      strokeDasharray={`${length} ${donutCircumference}`}
                      strokeDashoffset={-offset}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { strokeDasharray: `0 ${donutCircumference}` }
                      }
                      animate={{
                        strokeDasharray: `${length} ${donutCircumference}`,
                      }}
                      transition={{ duration: 0.65, ease: MOTION_EASE }}
                      className="cursor-pointer transition-all duration-150"
                      onMouseEnter={() =>
                        setHoveredFocus({ type: "budget", id: cat.id })
                      }
                      onMouseLeave={() => setHoveredFocus(null)}
                      onClick={() => togglePin({ type: "budget", id: cat.id })}
                    />
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                <span className="text-[11px] text-muted truncate max-w-[100px]">
                  {activeBudgetCategory ? activeBudgetCategory.name : "Total"}
                </span>
                <span className="font-mono text-sm font-semibold text-primary">
                  <AnimatedNumber
                    value={
                      activeBudgetCategory
                        ? activeBudgetCategory.amount
                        : plan.budget.total
                    }
                  />
                </span>
                <span className="font-mono text-[10px] text-fuchsia-300">
                  {activeBudgetCategory
                    ? `${activeBudgetCategory.percentage}%`
                    : plan.budget.currency}
                </span>
              </div>
            </div>

            <ul className="flex flex-col gap-2">
              {donutSegments.map(({ cat, color }) => {
                const isHighlighted = linked.budgets.has(cat.id);
                const isDimmed = linked.hasFocus && !isHighlighted;
                return (
                  <li key={cat.id}>
                    <button
                      type="button"
                      aria-pressed={
                        pinnedFocus?.type === "budget" &&
                        pinnedFocus.id === cat.id
                      }
                      onMouseEnter={() =>
                        setHoveredFocus({ type: "budget", id: cat.id })
                      }
                      onMouseLeave={() => setHoveredFocus(null)}
                      onFocus={() =>
                        setHoveredFocus({ type: "budget", id: cat.id })
                      }
                      onBlur={() => setHoveredFocus(null)}
                      onClick={() => togglePin({ type: "budget", id: cat.id })}
                      className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-sm)] border px-3 py-2 text-xs transition-all cursor-pointer ${
                        isHighlighted
                          ? "border-fuchsia-400/55 bg-fuchsia-500/12 shadow-[0_0_0_1px_rgba(212,175,55,0.18)]"
                          : "border-violet-300/10 bg-[#120a1f]/70 hover:border-violet-300/25"
                      } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: color }}
                        />
                        <span className="truncate font-medium text-primary">
                          {cat.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono">
                        <span className="text-secondary">
                          <AnimatedNumber value={cat.percentage} suffix="%" />
                        </span>
                        <span className="text-primary font-medium">
                          <AnimatedNumber
                            value={cat.amount}
                            suffix={` ${plan.budget.currency}`}
                          />
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </Card>

        {/* 3. Checklist */}
        <Card className="p-5 sm:p-6 lg:col-span-12 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-primary">
                Checklist
              </h2>
              <Badge variant="neutral">
                {completedChecklistCount} / {plan.checklist.length} done
              </Badge>
            </div>

            <div className="flex items-center gap-2.5">
              <svg
                width="44"
                height="44"
                viewBox="0 0 44 44"
                className="-rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(167,139,250,0.12)"
                  strokeWidth="4"
                />
                <motion.circle
                  cx="22"
                  cy="22"
                  r={ringRadius}
                  fill="none"
                  stroke="#a78bfa"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={MOTION_SPRING}
                />
              </svg>
              <span className="font-mono text-xs text-violet-200">
                {checklistProgress}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {groupedChecklist.map(([category, items]) => (
              <div key={category} className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-secondary">
                  {category}
                </h3>
                <ul className="flex flex-col gap-2">
                  {items.map((item) => {
                    const isDone = checkedSet.has(item.id);
                    const isHighlighted = linked.checklists.has(item.id);
                    const isDimmed = linked.hasFocus && !isHighlighted;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isDone}
                          onMouseEnter={() =>
                            setHoveredFocus({ type: "checklist", id: item.id })
                          }
                          onMouseLeave={() => setHoveredFocus(null)}
                          onFocus={() =>
                            setHoveredFocus({ type: "checklist", id: item.id })
                          }
                          onBlur={() => setHoveredFocus(null)}
                          onClick={() => onToggleChecklistItem(item.id)}
                          className={`flex w-full items-start gap-3 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-left text-xs transition-all cursor-pointer ${
                            isHighlighted
                              ? "border-violet-400/65 bg-violet-600/18"
                              : isDone
                              ? "border-[#d4af37]/30 bg-violet-600/12"
                              : "border-violet-300/12 bg-[#120a1f]/70 hover:border-violet-300/28"
                          } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                              isDone
                                ? "border-[#d4af37]/70 bg-violet-500 text-white"
                                : "border-violet-300/30 bg-transparent"
                            }`}
                          >
                            {isDone && (
                              <svg
                                className="h-3 w-3"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            )}
                          </span>
                          <span
                            className={`flex-1 leading-relaxed ${
                              isDone
                                ? "line-through text-muted"
                                : "text-primary"
                            }`}
                          >
                            {item.text}
                          </span>
                          <Badge
                            variant={
                              item.priority === "high"
                                ? "danger"
                                : item.priority === "medium"
                                ? "warning"
                                : "neutral"
                            }
                          >
                            {item.priority}
                          </Badge>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </motion.section>
  );
}
