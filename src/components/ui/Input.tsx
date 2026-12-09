"use client";

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  prefixSlot?: ReactNode;
  suffixSlot?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    error,
    prefixSlot,
    suffixSlot,
    className = "",
    id: providedId,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-medium tracking-wide text-secondary"
        >
          {label}
        </label>
      )}
      <div
        className={`group flex items-center gap-2 rounded-[var(--radius-md)] border bg-white/[0.04] px-3 transition-all duration-150 focus-within:bg-white/[0.06] ${
          error
            ? "border-rose-400/60 focus-within:border-rose-400 focus-within:shadow-[0_0_0_3px_rgba(251,113,133,0.16)]"
            : "border-white/10 hover:border-white/20 focus-within:border-indigo-400/70 focus-within:shadow-[0_0_0_3px_rgba(99,102,241,0.18)]"
        }`}
      >
        {prefixSlot && (
          <span className="text-muted shrink-0 select-none">{prefixSlot}</span>
        )}
        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-11 w-full bg-transparent text-sm text-primary placeholder:text-muted focus:outline-none ${className}`}
          {...props}
        />
        {suffixSlot && (
          <span className="text-muted shrink-0">{suffixSlot}</span>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
});
