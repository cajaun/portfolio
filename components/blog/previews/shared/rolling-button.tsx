"use client";

import { cn } from "@/lib/utils";

const ROLL = 32;

export function RollingButton({
  on,
  onChange,
  labels,
}: {
  on: boolean;
  onChange: (on: boolean) => void;
  labels: readonly [on: string, off: string];
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={cn(
        "flex h-9 items-center justify-center overflow-hidden rounded-full bg-preview-surface px-3.5 text-[13px] font-medium tracking-[-0.01em] text-preview-text shadow-custom transition-[background-color,transform] duration-200 ease-out will-change-transform active:scale-[0.97] [-webkit-tap-highlight-color:transparent] dark:bg-preview-dark-stage dark:text-preview-dark-text [@media(hover:hover)]:hover:bg-preview-surface-active dark:[@media(hover:hover)]:hover:bg-preview-dark-surface-raised",
      )}
    >
      <span className="relative grid h-8 overflow-hidden">
        {labels.map((label) => (
          <span
            key={label}
            aria-hidden="true"
            className="invisible col-start-1 row-start-1 h-8 whitespace-nowrap leading-8"
          >
            {label}
          </span>
        ))}
        <span
          style={{
            transform: `translateY(${on ? 0 : -ROLL}px)`,
            transition: "transform 300ms cubic-bezier(0.23, 1, 0.32, 1)",
          }}
          className="absolute inset-x-0 top-0 flex flex-col items-center"
        >
          <span
            className="h-8 whitespace-nowrap leading-8 transition-opacity duration-200"
            style={{ opacity: on ? 1 : 0 }}
          >
            {labels[0]}
          </span>
          <span
            className="h-8 whitespace-nowrap leading-8 transition-opacity duration-200"
            style={{ opacity: on ? 0 : 1 }}
          >
            {labels[1]}
          </span>
        </span>
      </span>
    </button>
  );
}
