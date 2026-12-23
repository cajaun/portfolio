"use client";

import { Calligraph } from "calligraph";

type MoreButtonProps = {
  expanded: boolean;
  hidden?: boolean;
  onToggle: () => void;
  controls?: string;
};

export default function MoreButton({
  expanded,
  hidden = false,
  onToggle,
  controls,
}: MoreButtonProps) {
  return (
    <button
      aria-controls={controls}
      aria-expanded={expanded}
      aria-hidden={hidden || undefined}
      className="more-button group flex select-none items-center text-base font-medium text-gray-200 transition-[color,opacity] duration-200 ease-out hover:text-black focus-visible:text-black dark:text-gray-100 dark:hover:text-white dark:focus-visible:text-white"
      data-hidden={hidden}
      onClick={onToggle}
      tabIndex={hidden ? -1 : undefined}
      type="button"
    >
      <Calligraph initial={false}>{expanded ? "Less" : "More"}</Calligraph>
      <span aria-hidden="true" className="more-button-arrow">
        <svg
          className="size-3.5"
          data-expanded={expanded}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.6"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 5v14" />
          <path d="m19 12-7 7-7-7" />
        </svg>
      </span>
    </button>
  );
}
