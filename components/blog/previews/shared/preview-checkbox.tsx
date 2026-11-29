"use client";

import { motion } from "framer-motion";
import { useId } from "react";

export function PreviewCheckbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  const labelId = useId();

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-labelledby={labelId}
        data-checked={checked ? "" : undefined}
        onClick={() => onChange(!checked)}
        className="relative flex size-5 shrink-0 items-center justify-center rounded-md border border-preview-border bg-preview-surface outline-none transition-[background-color,border-color,transform] duration-200 ease-out will-change-transform [-webkit-tap-highlight-color:transparent] after:absolute after:-inset-3 after:content-[''] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-preview-border data-[checked]:border-preview-text data-[checked]:bg-preview-text dark:border-preview-dark-border-strong dark:bg-preview-dark-surface dark:focus-visible:ring-preview-dark-border-strong dark:data-[checked]:border-preview-dark-text dark:data-[checked]:bg-preview-dark-text"
      >
        <svg
          aria-hidden="true"
          className="block size-3 stroke-preview-surface dark:stroke-preview-dark-stage"
          fill="none"
          viewBox="0 0 10 8"
        >
          <motion.path
            d="M1 4.25L3.5 6.75L9 1.25"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{
              pathLength: checked ? 1 : 0,
              opacity: checked ? 1 : 0,
            }}
            transition={
              checked
                ? {
                    pathLength: { duration: 0.25, ease: [0.23, 1, 0.32, 1] },
                    opacity: { duration: 0.1 },
                  }
                : {
                    pathLength: { duration: 0.15, ease: "easeOut" },
                    opacity: { duration: 0.1, delay: 0.05 },
                  }
            }
          />
        </svg>
      </button>
      <span
        id={labelId}
        onClick={() => onChange(!checked)}
        className="cursor-default select-none text-[13px] font-medium tracking-[-0.01em] text-preview-text dark:text-preview-dark-text"
      >
        {label}
      </span>
    </div>
  );
}
