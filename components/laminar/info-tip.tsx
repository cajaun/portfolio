"use client";

import { Info } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

function renderNote(note: string): ReactNode[] {
  return note.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code
        key={index}
        className="rounded bg-black/[0.04] px-1 font-mono text-[11px] text-preview-text dark:bg-white/[0.06] dark:text-preview-dark-text"
      >
        {part}
      </code>
    ) : (
      part
    ),
  );
}

type Position = { left: number; top: number };

export default function InfoTip({ note }: { note: string }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState<Position | null>(null);

  const show = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const left = Math.min(Math.max(center, 156), window.innerWidth - 156);
    setPosition({ left, top: rect.top });
  }, []);

  const hide = useCallback(() => setPosition(null), []);

  useEffect(() => {
    if (!position) return;
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide);
      window.removeEventListener("resize", hide);
    };
  }, [hide, position]);

  return (
    <>
      <button
        ref={triggerRef}
        aria-label={note.replaceAll("`", "")}
        className="grid size-5 shrink-0 place-items-center rounded text-preview-text-muted outline-none transition-colors duration-200 ease-out hover:bg-black/[0.04] hover:text-preview-text focus-visible:bg-black/[0.04] focus-visible:text-preview-text dark:text-preview-dark-text-muted dark:hover:bg-white/[0.06] dark:hover:text-preview-dark-text dark:focus-visible:bg-white/[0.06] dark:focus-visible:text-preview-dark-text"
        onBlur={hide}
        onFocus={show}
        onMouseEnter={show}
        onMouseLeave={hide}
        type="button"
      >
        <Info aria-hidden className="size-3.5" />
      </button>

      {position
        ? createPortal(
            <div
              role="tooltip"
              className="info-tip pointer-events-none fixed z-[100] w-max max-w-[18rem] rounded-lg bg-[lab(100_0_0)] px-2.5 py-1.5 text-[12px] font-medium leading-[18px] text-preview-text-muted shadow-custom dark:bg-preview-dark-stage dark:text-preview-dark-text-muted"
              style={{
                left: position.left,
                top: position.top - 8,
                translate: "-50% -100%",
              }}
            >
              {renderNote(note)}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
