"use client";

import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EventInputSchema, type EventInput } from "@/lib/schemas";
import {
  Button,
  Card,
  Input,
  MOTION_EASE,
  MOTION_SPRING,
  fadeUpVariants,
} from "./ui";

const EVENT_TYPE_CHIPS = [
  "College Fest",
  "Workshop",
  "Birthday Party",
  "Hackathon",
  "Team Offsite",
  "Community Meetup",
] as const;

const CURRENCIES = [
  "USD",
  "INR",
  "EUR",
  "GBP",
  "CAD",
  "AUD",
  "SGD",
  "JPY",
] as const;

function detectLocaleCurrency(): string {
  if (typeof navigator === "undefined") return "USD";
  const lang = navigator.language || "en-US";
  const region = lang.split("-")[1]?.toUpperCase();
  switch (region) {
    case "IN":
      return "INR";
    case "GB":
      return "GBP";
    case "CA":
      return "CAD";
    case "AU":
      return "AUD";
    case "SG":
      return "SGD";
    case "JP":
      return "JPY";
    case "DE":
    case "FR":
    case "ES":
    case "IT":
    case "NL":
    case "IE":
      return "EUR";
    default:
      return "USD";
  }
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatBudgetDisplay(rawDigits: string): string {
  if (!rawDigits) return "";
  const [intPart, decPart] = rawDigits.split(".");
  const formattedInt = intPart ? Number(intPart).toLocaleString("en-US") : "0";
  return decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
}

function sanitizeBudgetInput(value: string): string {
  const cleaned = value.replace(/[^\d.]/g, "");
  const dotIdx = cleaned.indexOf(".");
  if (dotIdx === -1) return cleaned;
  return (
    cleaned.slice(0, dotIdx + 1) +
    cleaned
      .slice(dotIdx + 1)
      .replace(/\./g, "")
      .slice(0, 2)
  );
}

type FieldKey = keyof EventInput;

export interface EventInputFormProps {
  onSubmit: (input: EventInput) => void;
  isSubmitting?: boolean;
  compact?: boolean;
  submittedInput?: EventInput | null;
  onEdit?: () => void;
}

const emptySubscribe = () => () => {};

export function EventInputForm({
  onSubmit,
  isSubmitting = false,
  compact = false,
  submittedInput = null,
  onEdit,
}: EventInputFormProps) {
  const [eventType, setEventType] = useState("");
  const [date, setDate] = useState("");
  const [budgetRaw, setBudgetRaw] = useState("");
  const detectedCurrency = useSyncExternalStore(
    emptySubscribe,
    detectLocaleCurrency,
    () => "USD"
  );
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(null);
  const currency = selectedCurrency ?? detectedCurrency;
  const [guestsRaw, setGuestsRaw] = useState("");
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});

  const todayIso = useSyncExternalStore(
    emptySubscribe,
    getLocalTodayIso,
    () => ""
  );

  const parsedBudget =
    budgetRaw.trim() === "" ? Number.NaN : Number(budgetRaw);
  const parsedGuests =
    guestsRaw.trim() === "" ? Number.NaN : Number(guestsRaw);

  const validation = useMemo(
    () =>
      EventInputSchema.safeParse({
        eventType,
        date,
        budget: parsedBudget,
        currency,
        guests: parsedGuests,
      }),
    [eventType, date, parsedBudget, currency, parsedGuests]
  );

  const fieldErrors = useMemo(() => {
    const map: Partial<Record<FieldKey, string>> = {};
    if (!validation.success) {
      for (const issue of validation.error.issues) {
        const key = issue.path[0] as FieldKey | undefined;
        if (key && !map[key]) {
          map[key] = issue.message;
        }
      }
    }
    return map;
  }, [validation]);

  const markTouched = (field: FieldKey) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleStepGuests = (delta: number) => {
    markTouched("guests");
    const current = Number.isFinite(parsedGuests) ? Math.trunc(parsedGuests) : 0;
    const next = Math.max(1, current + delta);
    setGuestsRaw(String(next));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched({
      eventType: true,
      date: true,
      budget: true,
      currency: true,
      guests: true,
    });
    if (!validation.success || isSubmitting) return;
    onSubmit(validation.data);
  };

  if (compact && submittedInput) {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.24, ease: MOTION_EASE }}
      >
        <Card
          tone="elevated"
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
            <span className="font-medium text-primary">
              {submittedInput.eventType}
            </span>
            <span className="font-mono text-xs text-secondary">
              {submittedInput.date}
            </span>
            <span className="font-mono text-xs text-fuchsia-300">
              {submittedInput.budget.toLocaleString()} {submittedInput.currency}
            </span>
            <span className="font-mono text-xs text-secondary">
              {submittedInput.guests} guests
            </span>
          </div>
          {onEdit && (
            <Button variant="ghost" size="sm" onClick={onEdit}>
              Edit
            </Button>
          )}
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      variants={fadeUpVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="mx-auto w-full max-w-2xl"
    >
      <Card tone="elevated" className="p-5 sm:p-8">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <Input
              label="Event type"
              name="eventType"
              type="text"
              value={eventType}
              onChange={(e) => {
                setEventType(e.target.value);
                markTouched("eventType");
              }}
              onBlur={() => markTouched("eventType")}
              placeholder="e.g. College Fest, Workshop, Birthday"
              autoComplete="off"
              error={touched.eventType ? fieldErrors.eventType : undefined}
            />
            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Common event types"
            >
              {EVENT_TYPE_CHIPS.map((chip) => {
                const active = eventType.trim().toLowerCase() === chip.toLowerCase();
                return (
                  <motion.button
                    key={chip}
                    type="button"
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={MOTION_SPRING}
                    onClick={() => {
                      setEventType(chip);
                      markTouched("eventType");
                    }}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-violet-400/65 bg-violet-600/25 text-violet-100 shadow-[0_0_0_1px_rgba(212,175,55,0.22)]"
                        : "border-violet-300/15 bg-[#120a1f]/75 text-secondary hover:border-violet-300/30 hover:text-primary"
                    }`}
                  >
                    {chip}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              label="Event date"
              name="date"
              type="date"
              min={todayIso}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                markTouched("date");
              }}
              onBlur={() => markTouched("date")}
              className="[color-scheme:dark]"
              error={touched.date ? fieldErrors.date : undefined}
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="guests-input"
                className="text-xs font-medium tracking-wide text-secondary"
              >
                Guests
              </label>
              <div
                className={`flex items-center rounded-[var(--radius-md)] border bg-[#120a1f]/75 transition-all duration-150 focus-within:bg-[#1a0f2d]/90 ${
                  touched.guests && fieldErrors.guests
                    ? "border-rose-500/65 focus-within:border-rose-400 focus-within:shadow-[0_0_0_3px_rgba(225,29,72,0.18)]"
                    : "border-violet-300/15 hover:border-violet-300/28 focus-within:border-violet-400/75 focus-within:shadow-[0_0_0_3px_rgba(124,58,237,0.2)]"
                }`}
              >
                <button
                  type="button"
                  aria-label="Decrease guests"
                  onClick={() => handleStepGuests(-1)}
                  className="h-11 px-3.5 text-base font-medium text-secondary hover:text-primary transition-colors cursor-pointer"
                >
                  −
                </button>
                <input
                  id="guests-input"
                  name="guests"
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={guestsRaw}
                  onChange={(e) => {
                    setGuestsRaw(e.target.value);
                    markTouched("guests");
                  }}
                  onBlur={() => markTouched("guests")}
                  placeholder="0"
                  aria-invalid={
                    touched.guests && fieldErrors.guests ? true : undefined
                  }
                  className="h-11 w-full bg-transparent text-center font-mono text-sm text-primary placeholder:text-muted focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  aria-label="Increase guests"
                  onClick={() => handleStepGuests(1)}
                  className="h-11 px-3.5 text-base font-medium text-secondary hover:text-primary transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
              <AnimatePresence mode="wait">
                {touched.guests && fieldErrors.guests && (
                  <motion.p
                    key="guests-err"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    role="alert"
                    className="text-xs text-rose-300"
                  >
                    {fieldErrors.guests}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="budget-input"
              className="text-xs font-medium tracking-wide text-secondary"
            >
              Total budget
            </label>
            <div
              className={`flex items-center rounded-[var(--radius-md)] border bg-[#120a1f]/75 pl-3 transition-all duration-150 focus-within:bg-[#1a0f2d]/90 ${
                touched.budget && fieldErrors.budget
                  ? "border-rose-500/65 focus-within:border-rose-400 focus-within:shadow-[0_0_0_3px_rgba(225,29,72,0.18)]"
                  : "border-violet-300/15 hover:border-violet-300/28 focus-within:border-violet-400/75 focus-within:shadow-[0_0_0_3px_rgba(124,58,237,0.2)]"
              }`}
            >
              <input
                id="budget-input"
                name="budget"
                type="text"
                inputMode="decimal"
                value={formatBudgetDisplay(budgetRaw)}
                onChange={(e) => {
                  setBudgetRaw(sanitizeBudgetInput(e.target.value));
                  markTouched("budget");
                }}
                onBlur={() => markTouched("budget")}
                placeholder="0"
                aria-invalid={
                  touched.budget && fieldErrors.budget ? true : undefined
                }
                className="h-11 w-full bg-transparent font-mono text-sm text-primary placeholder:text-muted focus:outline-none"
              />
              <label htmlFor="currency-select" className="sr-only">
                Currency
              </label>
              <select
                id="currency-select"
                name="currency"
                value={currency}
                onChange={(e) => {
                  setSelectedCurrency(e.target.value);
                  markTouched("currency");
                }}
                className="h-11 rounded-r-[var(--radius-md)] border-l border-violet-300/15 bg-[#1a0f2d]/70 px-3 font-mono text-xs font-medium text-violet-200 focus:outline-none cursor-pointer"
              >
                {CURRENCIES.map((code) => (
                  <option
                    key={code}
                    value={code}
                    className="bg-[#120a1f] text-primary"
                  >
                    {code}
                  </option>
                ))}
              </select>
            </div>
            <AnimatePresence mode="wait">
              {touched.budget && fieldErrors.budget && (
                <motion.p
                  key="budget-err"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  role="alert"
                  className="text-xs text-rose-300"
                >
                  {fieldErrors.budget}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="pt-1">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={isSubmitting}
              disabled={!validation.success}
              className="w-full"
            >
              {isSubmitting ? "Planning..." : "Assemble the Trio"}
            </Button>
          </div>
        </form>
      </Card>
    </motion.div>
  );
}
