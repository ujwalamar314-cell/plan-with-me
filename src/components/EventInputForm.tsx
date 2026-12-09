"use client";

import {
  useMemo,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EventInputSchema, type EventInput } from "@/lib/schemas";
import { Button, Card, MOTION_EASE, fadeUpVariants } from "./ui";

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
  const [focusedField, setFocusedField] = useState<FieldKey | null>(null);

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
          tone="floating"
          aria-label="Event summary"
          className="flex flex-wrap items-center justify-between gap-3 px-1 py-2"
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-white">
            <span className="font-medium text-white">
              {submittedInput.eventType}
            </span>
            <span className="tabular-nums text-xs text-white/80">
              {submittedInput.date}
            </span>
            <span className="tabular-nums text-xs text-rose-300">
              {submittedInput.budget.toLocaleString()} {submittedInput.currency}
            </span>
            <span className="tabular-nums text-xs text-white/80">
              {submittedInput.guests} guests
            </span>
          </div>
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onEdit}
              aria-label="Edit event details"
            >
              Edit
            </Button>
          )}
        </Card>
      </motion.div>
    );
  }

  const isEventTypeActive = focusedField === "eventType" || eventType.length > 0;
  const isDateActive = focusedField === "date" || date.length > 0;
  const isGuestsActive = focusedField === "guests" || guestsRaw.length > 0;
  const isBudgetActive = focusedField === "budget" || budgetRaw.length > 0;

  return (
    <motion.div
      layout
      variants={fadeUpVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="mx-auto w-full max-w-xl"
    >
      <Card tone="elevated" className="p-6 sm:p-9">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-7">
          {/* Event type (underline + floating label) */}
          <div className="relative pt-4">
            <label
              htmlFor="event-type-input"
              className={`pointer-events-none absolute left-0 transition-all duration-200 origin-left ${
                isEventTypeActive
                  ? "top-0 text-xs text-white/75 scale-90"
                  : "top-6 text-sm text-white/70"
              }`}
            >
              Event type
            </label>
            <input
              id="event-type-input"
              name="eventType"
              type="text"
              value={eventType}
              onFocus={() => setFocusedField("eventType")}
              onChange={(e) => {
                setEventType(e.target.value);
                markTouched("eventType");
              }}
              onBlur={() => {
                setFocusedField((prev) => (prev === "eventType" ? null : prev));
                markTouched("eventType");
              }}
              autoComplete="off"
              aria-invalid={
                touched.eventType && fieldErrors.eventType ? true : undefined
              }
              aria-describedby={
                touched.eventType && fieldErrors.eventType
                  ? "event-type-error"
                  : undefined
              }
              className={`h-10 w-full bg-transparent border-0 border-b text-sm text-white focus:outline-none transition-colors ${
                touched.eventType && fieldErrors.eventType
                  ? "border-rose-400"
                  : focusedField === "eventType"
                  ? "border-[#e11d48]"
                  : "border-white/25 hover:border-white/45"
              }`}
            />
            <AnimatePresence mode="wait">
              {touched.eventType && fieldErrors.eventType && (
                <motion.p
                  key="eventType-err"
                  id="event-type-error"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  role="alert"
                  className="mt-1.5 text-xs text-rose-300"
                >
                  {fieldErrors.eventType}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
            {/* Event date (underline + floating label) */}
            <div className="relative pt-4">
              <label
                htmlFor="date-input"
                className={`pointer-events-none absolute left-0 transition-all duration-200 origin-left ${
                  isDateActive
                    ? "top-0 text-xs text-white/75 scale-90"
                    : "top-6 text-sm text-white/70"
                }`}
              >
                Event date
              </label>
              <input
                id="date-input"
                name="date"
                type="date"
                min={todayIso}
                value={date}
                onFocus={() => setFocusedField("date")}
                onChange={(e) => {
                  setDate(e.target.value);
                  markTouched("date");
                }}
                onBlur={() => {
                  setFocusedField((prev) => (prev === "date" ? null : prev));
                  markTouched("date");
                }}
                aria-invalid={
                  touched.date && fieldErrors.date ? true : undefined
                }
                aria-describedby={
                  touched.date && fieldErrors.date ? "date-error" : undefined
                }
                className={`h-10 w-full bg-transparent border-0 border-b text-sm focus:outline-none transition-colors [color-scheme:dark] ${
                  isDateActive ? "text-white" : "text-transparent"
                } ${
                  touched.date && fieldErrors.date
                    ? "border-rose-400"
                    : focusedField === "date"
                    ? "border-[#e11d48]"
                    : "border-white/25 hover:border-white/45"
                }`}
              />
              <AnimatePresence mode="wait">
                {touched.date && fieldErrors.date && (
                  <motion.p
                    key="date-err"
                    id="date-error"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    role="alert"
                    className="mt-1.5 text-xs text-rose-300"
                  >
                    {fieldErrors.date}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            {/* Guests (underline + floating label + stepper) */}
            <div className="relative pt-4">
              <label
                htmlFor="guests-input"
                className={`pointer-events-none absolute left-0 transition-all duration-200 origin-left ${
                  isGuestsActive
                    ? "top-0 text-xs text-white/75 scale-90"
                    : "top-6 text-sm text-white/70"
                }`}
              >
                Guests
              </label>
              <div
                className={`flex items-center border-0 border-b transition-colors ${
                  touched.guests && fieldErrors.guests
                    ? "border-rose-400"
                    : focusedField === "guests"
                    ? "border-[#e11d48]"
                    : "border-white/25 hover:border-white/45"
                }`}
              >
                <input
                  id="guests-input"
                  name="guests"
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={guestsRaw}
                  onFocus={() => setFocusedField("guests")}
                  onChange={(e) => {
                    setGuestsRaw(e.target.value);
                    markTouched("guests");
                  }}
                  onBlur={() => {
                    setFocusedField((prev) => (prev === "guests" ? null : prev));
                    markTouched("guests");
                  }}
                  aria-invalid={
                    touched.guests && fieldErrors.guests ? true : undefined
                  }
                  aria-describedby={
                    touched.guests && fieldErrors.guests
                      ? "guests-error"
                      : undefined
                  }
                  className="h-10 w-full bg-transparent tabular-nums text-sm text-white focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <button
                  type="button"
                  aria-label="Decrease guests"
                  onClick={() => handleStepGuests(-1)}
                  className="h-10 px-2.5 text-base text-white/70 hover:text-white transition-colors cursor-pointer"
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label="Increase guests"
                  onClick={() => handleStepGuests(1)}
                  className="h-10 px-2 text-base text-white/70 hover:text-white transition-colors cursor-pointer"
                >
                  +
                </button>
              </div>
              <AnimatePresence mode="wait">
                {touched.guests && fieldErrors.guests && (
                  <motion.p
                    key="guests-err"
                    id="guests-error"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    role="alert"
                    className="mt-1.5 text-xs text-rose-300"
                  >
                    {fieldErrors.guests}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Total budget (underline + floating label + currency) */}
          <div className="relative pt-4">
            <label
              htmlFor="budget-input"
              className={`pointer-events-none absolute left-0 transition-all duration-200 origin-left ${
                isBudgetActive
                  ? "top-0 text-xs text-white/75 scale-90"
                  : "top-6 text-sm text-white/70"
              }`}
            >
              Total budget
            </label>
            <div
              className={`flex items-center border-0 border-b transition-colors ${
                touched.budget && fieldErrors.budget
                  ? "border-rose-400"
                  : focusedField === "budget"
                  ? "border-[#e11d48]"
                  : "border-white/25 hover:border-white/45"
              }`}
            >
              <input
                id="budget-input"
                name="budget"
                type="text"
                inputMode="decimal"
                value={formatBudgetDisplay(budgetRaw)}
                onFocus={() => setFocusedField("budget")}
                onChange={(e) => {
                  setBudgetRaw(sanitizeBudgetInput(e.target.value));
                  markTouched("budget");
                }}
                onBlur={() => {
                  setFocusedField((prev) => (prev === "budget" ? null : prev));
                  markTouched("budget");
                }}
                aria-invalid={
                  touched.budget && fieldErrors.budget ? true : undefined
                }
                aria-describedby={
                  touched.budget && fieldErrors.budget
                    ? "budget-error"
                    : undefined
                }
                className="h-10 w-full bg-transparent tabular-nums text-sm text-white focus:outline-none"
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
                className="h-10 bg-transparent pl-3 pr-1 tabular-nums text-xs font-medium text-white/90 focus:outline-none cursor-pointer"
              >
                {CURRENCIES.map((code) => (
                  <option
                    key={code}
                    value={code}
                    className="bg-[#18050b] text-white"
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
                  id="budget-error"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  role="alert"
                  className="mt-1.5 text-xs text-rose-300"
                >
                  {fieldErrors.budget}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="pt-2">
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
