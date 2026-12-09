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
        className={`group flex items-center gap-2 rounded-[var(--radius-md)] border bg-[#120a1f]/75 px-3 transition-all duration-150 focus-within:bg-[#1a0f2d]/90 ${
          error
            ? "border-rose-500/65 focus-within:border-rose-400 focus-within:shadow-[0_0_0_3px_rgba(225,29,72,0.18)]"
            : "border-violet-300/15 hover:border-violet-300/28 focus-within:border-violet-400/75 focus-within:shadow-[0_0_0_3px_rgba(124,58,237,0.2)]"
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
