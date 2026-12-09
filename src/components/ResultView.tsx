"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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
} from "./ui";
import type { TrackedIssue } from "./usePlanRun";

const CHART_COLORS = [
  "#881337",
  "#be185d",
  "#e11d48",
  "#f43f5e",
  "#fb7185",
  "#9f1239",
  "#fda4af",
];

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;
const TOTAL_PAGES = 3;
const SCROLL_THRESHOLD = 95;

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
  compactHeader?: ReactNode;
}

export function ResultView({
  input,
  result,
  trackedIssues,
  checkedIds,
  onToggleChecklistItem,
  onReset,
  compactHeader,
}: ResultViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const { plan, rounds, unresolvedIssues } = result;

  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [scrollIntent, setScrollIntent] = useState(0); // -1 (up) to +1 (down)

  const [hoveredFocus, setHoveredFocus] = useState<LinkFocus>(null);
  const [pinnedFocus, setPinnedFocus] = useState<LinkFocus>(null);
  const [copied, setCopied] = useState(false);

  const intentRef = useRef(0);
  const lastScrollAtRef = useRef(0);
  const lockUntilRef = useRef(0);
  const touchStartYRef = useRef<number | null>(null);
  const pageRef = useRef(0);
  useEffect(() => {
    pageRef.current = pageIndex;
  }, [pageIndex]);

  const goToPage = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_PAGES - 1, next));
    if (clamped === pageRef.current) return;
    setDirection(clamped > pageRef.current ? 1 : -1);
    setPageIndex(clamped);
    intentRef.current = 0;
    setScrollIntent(0);
    lockUntilRef.current = performance.now() + 450;
  }, []);

  // Gently decay scrollIntent back to 0 only after user pauses scrolling
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const now = performance.now();
      if (
        Math.abs(intentRef.current) > 0.005 &&
        now - lastScrollAtRef.current > 450
      ) {
        intentRef.current *= 0.93;
        if (Math.abs(intentRef.current) < 0.01) {
          intentRef.current = 0;
        }
        setScrollIntent(intentRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Intercept wheel, touch, and PageUp/PageDown/ArrowUp/ArrowDown without scrolling the page
  useEffect(() => {
    const applyDelta = (deltaY: number) => {
      const now = performance.now();
      if (now < lockUntilRef.current) return;

      const currentPage = pageRef.current;
      // Ignore scrolling past first or last page
      if (deltaY > 0 && currentPage >= TOTAL_PAGES - 1) {
        if (intentRef.current > 0) {
          intentRef.current = 0;
          setScrollIntent(0);
        }
        return;
      }
      if (deltaY < 0 && currentPage <= 0) {
        if (intentRef.current < 0) {
          intentRef.current = 0;
          setScrollIntent(0);
        }
        return;
      }

      lastScrollAtRef.current = now;
      const next = Math.max(
        -1,
        Math.min(1, intentRef.current + deltaY / SCROLL_THRESHOLD)
      );
      intentRef.current = next;
      setScrollIntent(next);

      if (next >= 1 && currentPage < TOTAL_PAGES - 1) {
        goToPage(currentPage + 1);
      } else if (next <= -1 && currentPage > 0) {
        goToPage(currentPage - 1);
      }
    };

    const onWheel = (e: WheelEvent) => {
      const isDesktop = window.innerWidth >= 1024;
      const canScrollPage =
        document.documentElement.scrollHeight > window.innerHeight + 4;
      if (!isDesktop && canScrollPage) {
        const atTop = window.scrollY <= 2;
        const atBottom =
          window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2;
        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
          return;
        }
      }
      e.preventDefault();
      applyDelta(e.deltaY);
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const y = e.touches[0]?.clientY;
      if (y === undefined) return;
      const delta = touchStartYRef.current - y;
      const isDesktop = window.innerWidth >= 1024;
      const canScrollPage =
        document.documentElement.scrollHeight > window.innerHeight + 4;
      if (!isDesktop && canScrollPage) {
        const atTop = window.scrollY <= 2;
        const atBottom =
          window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2;
        if ((delta > 0 && !atBottom) || (delta < 0 && !atTop)) {
          touchStartYRef.current = y;
          return;
        }
      }
      e.preventDefault();
      touchStartYRef.current = y;
      applyDelta(delta * 1.6);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "PageDown") {
        e.preventDefault();
        goToPage(pageRef.current + 1);
      } else if (e.key === "PageUp") {
        e.preventDefault();
        goToPage(pageRef.current - 1);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [goToPage]);

  const activeFocus = hoveredFocus ?? pinnedFocus;
  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const togglePin = (next: NonNullable<LinkFocus>) => {
    setPinnedFocus((prev) =>
      prev && prev.type === next.type && prev.id === next.id ? null : next
    );
  };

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

  const downProgress = scrollIntent > 0 ? Math.min(1, scrollIntent) : 0;
  const upProgress = scrollIntent < 0 ? Math.min(1, -scrollIntent) : 0;

  return (
    <section
      aria-label="Final event plan"
      className="relative flex min-h-dvh lg:h-dvh w-full flex-col justify-start lg:justify-center pt-16 pb-20 lg:py-0 overflow-x-hidden lg:overflow-hidden"
    >
      {/* Upward scroll chevron (always visible when previous page exists; floats gently, clickable, reacts to scroll up) */}
      {pageIndex > 0 && (
        <div
          className="fixed left-1/2 top-9 z-40 -translate-x-1/2"
          style={{
            opacity: upProgress > 0.02 ? 0.55 + upProgress * 0.45 : undefined,
            transform: `translate3d(-50%, ${-upProgress * 24}px, 0)`,
          }}
        >
          <motion.button
            type="button"
            aria-label="Previous page"
            onClick={() => goToPage(pageIndex - 1)}
            animate={
              upProgress > 0.02 || prefersReducedMotion
                ? { y: 0 }
                : { y: [0, -5, 0] }
            }
            transition={
              upProgress > 0.02 || prefersReducedMotion
                ? { duration: 0.15 }
                : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
            }
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 15l6-6 6 6" />
            </svg>
          </motion.button>
        </div>
      )}

      {/* Downward scroll chevron (always visible when next page exists; floats gently, clickable, reacts to scroll down) */}
      {pageIndex < TOTAL_PAGES - 1 && (
        <div
          className="fixed bottom-9 left-1/2 z-40 -translate-x-1/2"
          style={{
            opacity:
              downProgress > 0.02 ? 0.55 + downProgress * 0.45 : undefined,
            transform: `translate3d(-50%, ${downProgress * 24}px, 0)`,
          }}
        >
          <motion.button
            type="button"
            aria-label="Next page"
            onClick={() => goToPage(pageIndex + 1)}
            animate={
              downProgress > 0.02 || prefersReducedMotion
                ? { y: 0 }
                : { y: [0, 5, 0] }
            }
            transition={
              downProgress > 0.02 || prefersReducedMotion
                ? { duration: 0.15 }
                : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
            }
            className="flex h-9 w-9 items-center justify-center rounded-full text-white/60 hover:text-white transition-colors cursor-pointer"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </motion.button>
        </div>
      )}

      <AnimatePresence mode="wait" custom={direction}>
        {pageIndex === 0 && (
          <motion.div
            key="page-schedule-budget"
            custom={direction}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: direction * 24 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -direction * 24 }
            }
            transition={{ duration: 0.28, ease: MOTION_EASE }}
            className="flex w-full flex-col gap-5"
          >
            {compactHeader}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              {/* 1. Schedule Timeline */}
              <Card
                tone="floating"
                className="p-2 sm:p-3 lg:col-span-5 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
                    Schedule
                  </h2>
                  <Badge variant="neutral">{plan.schedule.length} slots</Badge>
                </div>

                <div className="lg:max-h-[64dvh] lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pl-2">
                  <ol className="relative flex flex-col gap-2 border-l border-white/15 pl-5 ml-1.5">
                  {plan.schedule.map((slot) => {
                    const isHighlighted = linked.slots.has(slot.id);
                    const isDimmed = linked.hasFocus && !isHighlighted;
                    const readiness = slotReadiness.get(slot.id);
                    const allDone =
                      readiness &&
                      readiness.total > 0 &&
                      readiness.done === readiness.total;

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
                              ? "border-rose-300 bg-[#e11d48]"
                              : isHighlighted
                              ? "border-rose-300 bg-[#be185d]"
                              : "border-[#9f1239] bg-black"
                          }`}
                        />
                        <button
                          type="button"
                          aria-pressed={
                            pinnedFocus?.type === "slot" &&
                            pinnedFocus.id === slot.id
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
                          className={`w-full text-left rounded-[var(--radius-sm)] px-3 py-1.5 transition-all cursor-pointer ${
                            isHighlighted
                              ? "bg-[#881337]/25"
                              : "hover:bg-white/[0.04]"
                          } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="tabular-nums text-xs text-rose-300">
                              {slot.startTime} – {slot.endTime}
                            </span>
                            {readiness && readiness.total > 0 && (
                              <span
                                className={`tabular-nums text-[10px] ${
                                  allDone ? "text-rose-200" : "text-white/55"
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
                            <div className="text-xs text-secondary line-clamp-2">
                              {slot.note}
                            </div>
                          )}
                        </button>
                      </motion.li>
                    );
                  })}
                  </ol>
                </div>
              </Card>

              {/* 2. Budget Breakdown */}
              <Card
                tone="floating"
                className="p-2 sm:p-3 lg:col-span-7 flex flex-col gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
                    Budget
                  </h2>
                  <div className="flex items-center gap-2 tabular-nums text-xs">
                    <span className="text-white/75">
                      Allocated:{" "}
                      <AnimatedNumber
                        value={allocatedBudget}
                        suffix={` ${plan.budget.currency}`}
                        className="text-white"
                      />
                    </span>
                    <span
                      className={
                        Math.abs(remainingBudget) <= 1
                          ? "text-rose-200"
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
                      role="img"
                      aria-label={`Budget breakdown: ${plan.budget.categories
                        .map((c) => `${c.name} ${c.percentage}%`)
                        .join(", ")}`}
                    >
                      <circle
                        cx="72"
                        cy="72"
                        r={donutRadius}
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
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
                            onClick={() =>
                              togglePin({ type: "budget", id: cat.id })
                            }
                          />
                        );
                      })}
                    </svg>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                      <span className="text-[11px] text-muted truncate max-w-[100px]">
                        {activeBudgetCategory
                          ? activeBudgetCategory.name
                          : "Total"}
                      </span>
                      <span className="tabular-nums text-sm font-semibold text-primary">
                        <AnimatedNumber
                          value={
                            activeBudgetCategory
                              ? activeBudgetCategory.amount
                              : plan.budget.total
                          }
                        />
                      </span>
                      <span className="tabular-nums text-[10px] text-rose-300">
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
                            onClick={() =>
                              togglePin({ type: "budget", id: cat.id })
                            }
                            className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-xs transition-all cursor-pointer ${
                              isHighlighted
                                ? "bg-[#881337]/30"
                                : "hover:bg-white/[0.04]"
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
                            <div className="flex items-center gap-3 shrink-0 tabular-nums">
                              <span className="text-secondary">
                                <AnimatedNumber
                                  value={cat.percentage}
                                  suffix="%"
                                />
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
            </div>
          </motion.div>
        )}

        {pageIndex === 1 && (
          <motion.div
            key="page-checklist"
            custom={direction}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: direction * 24 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -direction * 24 }
            }
            transition={{ duration: 0.28, ease: MOTION_EASE }}
            className="flex w-full flex-col gap-5"
          >
            <Card tone="floating" className="p-2 sm:p-3 flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h2 className="font-[family-name:var(--font-display)] text-base font-semibold text-white">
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
                    role="img"
                    aria-label={`Checklist ${checklistProgress}% complete`}
                  >
                    <circle
                      cx="22"
                      cy="22"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="4"
                    />
                    <motion.circle
                      cx="22"
                      cy="22"
                      r={ringRadius}
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      animate={{ strokeDashoffset: ringOffset }}
                      transition={MOTION_SPRING}
                    />
                  </svg>
                  <span className="tabular-nums text-xs text-rose-200">
                    {checklistProgress}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 max-h-[68dvh] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {groupedChecklist.map(([category, items]) => (
                  <div key={category} className="flex flex-col gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-white/75">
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
                                setHoveredFocus({
                                  type: "checklist",
                                  id: item.id,
                                })
                              }
                              onMouseLeave={() => setHoveredFocus(null)}
                              onFocus={() =>
                                setHoveredFocus({
                                  type: "checklist",
                                  id: item.id,
                                })
                              }
                              onBlur={() => setHoveredFocus(null)}
                              onClick={() => onToggleChecklistItem(item.id)}
                              className={`flex w-full items-start gap-3 rounded-[var(--radius-md)] px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                                isHighlighted
                                  ? "bg-[#881337]/30"
                                  : isDone
                                  ? "bg-white/[0.03]"
                                  : "hover:bg-white/[0.04]"
                              } ${isDimmed ? "opacity-45" : "opacity-100"}`}
                            >
                              <span
                                aria-hidden="true"
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                  isDone
                                    ? "border-[#e11d48] bg-[#881337] text-white"
                                    : "border-white/35 bg-transparent"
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
          </motion.div>
        )}

        {pageIndex === 2 && (
          <motion.div
            key="page-download"
            custom={direction}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: direction * 24 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: -direction * 24 }
            }
            transition={{ duration: 0.28, ease: MOTION_EASE }}
            className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 text-center"
          >
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Badge
                variant={unresolvedIssues.length === 0 ? "success" : "warning"}
              >
                Checked by Devil&apos;s Advocate
              </Badge>
              <span className="tabular-nums text-xs text-white/80">
                {rounds} round{rounds === 1 ? "" : "s"}
              </span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="tabular-nums text-xs text-rose-200">
                {issuesFixedCount} fixed
              </span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="tabular-nums text-xs text-rose-300">
                {completedChecklistCount}/{plan.checklist.length} ready
              </span>
              {unresolvedIssues.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-white/40">
                    ·
                  </span>
                  <span className="tabular-nums text-xs text-rose-300">
                    {unresolvedIssues.length} unresolved
                  </span>
                </>
              )}
            </div>

            {unresolvedIssues.length > 0 && (
              <ul className="flex w-full flex-col gap-2 text-left">
                {unresolvedIssues.map((issue) => (
                  <li
                    key={issue.id}
                    className="flex flex-wrap items-baseline gap-2 px-1 py-1 text-xs"
                  >
                    <Badge variant="danger">{issue.severity}</Badge>
                    <span className="tabular-nums text-[11px] text-white/55">
                      {issue.deliverable}
                    </span>
                    <span className="text-white/90">{issue.problem}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button variant="ghost" size="md" onClick={handleCopy}>
                {copied ? "Copied" : "Copy plan"}
              </Button>
              <span role="status" aria-live="polite" className="sr-only">
                {copied ? "Plan copied to clipboard" : ""}
              </span>
              <Button variant="ghost" size="md" onClick={handleDownload}>
                Download .md
              </Button>
              <Button variant="primary" size="md" onClick={onReset}>
                Plan another event
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
