"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import type { EventInput } from "@/lib/schemas";
import { AppShell } from "./AppShell";
import { EventInputForm } from "./EventInputForm";

export function PlannerWorkspace() {
  const [submittedInput, setSubmittedInput] = useState<EventInput | null>(null);

  const handleSubmit = (input: EventInput) => {
    setSubmittedInput(input);
  };

  const handleReset = () => {
    setSubmittedInput(null);
  };

  return (
    <AppShell>
      <div className="flex flex-1 flex-col justify-center gap-6">
        <AnimatePresence mode="wait">
          <EventInputForm
            key={submittedInput ? "compact" : "expanded"}
            onSubmit={handleSubmit}
            compact={Boolean(submittedInput)}
            submittedInput={submittedInput}
            onEdit={handleReset}
          />
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
