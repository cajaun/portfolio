"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { cn } from "@/lib/utils";

export const SECTIONS = [
  { id: "intro", toc: 36, heading: 120, lines: 4 },
  { id: "setup", toc: 44, heading: 96, lines: 7 },
  { id: "root", toc: 32, heading: 136, lines: 3 },
  { id: "margin", toc: 52, heading: 112, lines: 6 },
  { id: "active", toc: 40, heading: 128, lines: 5 },
  { id: "notes", toc: 28, heading: 88, lines: 2 },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

const LINE_WIDTHS = ["100%", "94%", "98%", "88%", "96%", "72%", "90%"];
const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const MOVE_MS = 300;
const HEADER = 74;

export type ScrollSpyHandle = {
  go: (direction: 1 | -1) => void;
};

export type ScrollSpyProps = {
  rootRef: RefObject<HTMLDivElement>;
  mode?: "visible" | "line";
  showLine?: boolean;
  highlight?: "none" | "jump" | "slide";
  bottomFix?: boolean;
  lockOnClick?: boolean;
  controlRef?: RefObject<ScrollSpyHandle | null>;
};

type Box = { left: number; top: number; width: number; height: number };

export function ScrollSpy({
  rootRef,
  mode = "line",
  showLine = false,
  highlight = "slide",
  bottomFix = true,
  lockOnClick = true,
  controlRef,
}: ScrollSpyProps) {
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const itemRefs = useRef<Partial<Record<SectionId, HTMLButtonElement | null>>>({});
  const tocRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const locked = useRef(false);
  const unlockTimer = useRef<ReturnType<typeof setTimeout>>();
  const atBottom = useRef(false);
  const lineActive = useRef<SectionId>("intro");

  const [visible, setVisible] = useState<Set<SectionId>>(() => new Set(["intro"]));
  const [active, setActive] = useState<SectionId>("intro");
  const [narrow, setNarrow] = useState(false);
  const [rootHeight, setRootHeight] = useState(448);
  const [boxes, setBoxes] = useState<Partial<Record<SectionId, Box>>>({});
  const [tocSize, setTocSize] = useState({ width: 0, height: 0 });

  const line = HEADER + (narrow ? 64 : 40);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const toc = tocRef.current;
    if (!root || !toc) return;

    setNarrow(root.clientWidth < 520);
    setRootHeight(root.clientHeight);

    const tocRect = toc.getBoundingClientRect();
    const next: Partial<Record<SectionId, Box>> = {};
    for (const section of SECTIONS) {
      const item = itemRefs.current[section.id];
      if (!item) continue;
      const rect = item.getBoundingClientRect();
      next[section.id] = {
        left: rect.left - tocRect.left,
        top: rect.top - tocRect.top,
        width: rect.width,
        height: rect.height,
      };
    }
    setBoxes(next);
    setTocSize({ width: tocRect.width, height: tocRect.height });
  }, [rootRef]);

  useEffect(() => {
    measure();
    const root = rootRef.current;
    const toc = tocRef.current;
    if (!root || !toc) return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(toc);
    return () => observer.disconnect();
  }, [measure, narrow]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const rootMargin =
      mode === "line"
        ? `-${line}px 0px -${Math.max(rootHeight - line - 1, 0)}px 0px`
        : `-${narrow ? HEADER + 48 : HEADER}px 0px 0px 0px`;

    const observer = new IntersectionObserver(
      (entries) => {
        if (mode === "visible") {
          setVisible((current) => {
            const next = new Set(current);
            for (const entry of entries) {
              const id = (entry.target as HTMLElement).dataset.section as SectionId;
              if (entry.isIntersecting) next.add(id);
              else next.delete(id);
            }
            return next;
          });
          return;
        }

        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          lineActive.current = (entry.target as HTMLElement).dataset.section as SectionId;
        }

        if (locked.current) return;
        if (bottomFix && atBottom.current) return;
        setActive(lineActive.current);
      },
      { root, rootMargin, threshold: 0 },
    );

    for (const section of SECTIONS) {
      const node = sectionRefs.current[section.id];
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [rootRef, mode, line, rootHeight, narrow, bottomFix]);

  useEffect(() => {
    const root = rootRef.current;
    const bottom = bottomRef.current;
    if (!root || !bottom || !bottomFix || mode !== "line") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        atBottom.current = entry.isIntersecting;
        if (locked.current) return;
        setActive(entry.isIntersecting ? SECTIONS[SECTIONS.length - 1].id : lineActive.current);
      },
      { root, threshold: 1 },
    );

    observer.observe(bottom);
    return () => {
      observer.disconnect();
      atBottom.current = false;
    };
  }, [rootRef, bottomFix, mode]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onScroll = () => {
      if (!locked.current) return;
      clearTimeout(unlockTimer.current);
      unlockTimer.current = setTimeout(() => {
        locked.current = false;
      }, 120);
    };
    root.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      root.removeEventListener("scroll", onScroll);
      clearTimeout(unlockTimer.current);
    };
  }, [rootRef]);

  const scrollTo = useCallback(
    (id: SectionId) => {
      const root = rootRef.current;
      const section = sectionRefs.current[id];
      if (!root || !section) return;

      const top =
        root.scrollTop +
        section.getBoundingClientRect().top -
        root.getBoundingClientRect().top -
        line +
        12;
      const max = root.scrollHeight - root.clientHeight;

      if (lockOnClick && mode === "line") {
        locked.current = true;
        setActive(id);
        clearTimeout(unlockTimer.current);
        unlockTimer.current = setTimeout(() => {
          locked.current = false;
        }, 700);
      }

      root.scrollTo({ top: Math.min(Math.max(top, 0), max), behavior: "smooth" });
    },
    [rootRef, line, lockOnClick, mode],
  );

  useEffect(() => {
    if (!controlRef) return;
    (controlRef as { current: ScrollSpyHandle | null }).current = {
      go: (direction) => {
        const index = SECTIONS.findIndex((section) => section.id === active);
        const next = SECTIONS[Math.min(Math.max(index + direction, 0), SECTIONS.length - 1)];
        scrollTo(next.id);
      },
    };
  }, [controlRef, active, scrollTo]);

  const isOn = (id: SectionId) => (mode === "visible" ? visible.has(id) : active === id);

  const box = boxes[active];
  const showSurface = highlight !== "none" && mode === "line" && box;
  const clip = (inset: number, radius: number): CSSProperties => {
    if (!box) return {};
    const right = tocSize.width - box.left - box.width;
    const bottom = tocSize.height - box.top - box.height;
    return {
      clipPath: `inset(${box.top + inset}px ${right + inset}px ${bottom + inset}px ${box.left + inset}px round ${radius}px)`,
      transition: highlight === "slide" ? `clip-path ${MOVE_MS}ms ${EASE}` : "none",
    };
  };

  return (
    <>
      <div
        className={cn(
          "mx-auto flex w-full max-w-[38rem] gap-8 px-4 pb-10 sm:px-8",
          narrow ? "flex-col gap-4" : "flex-row-reverse items-start",
        )}
      >
        <div
          className={cn(
            "z-10 shrink-0",
            narrow
              ? "sticky top-[74px] -mx-4 bg-preview-surface-muted px-4 pb-2 pt-1 dark:bg-preview-dark-stage"
              : "sticky top-[96px] w-36",
          )}
        >
          <div ref={tocRef} className="relative">
            {showSurface ? (
              <div className="pointer-events-none absolute inset-0 [filter:drop-shadow(0_8px_16px_rgb(0_0_0/0.08))] dark:[filter:drop-shadow(0_8px_16px_rgb(0_0_0/0.5))]">
                <div
                  style={clip(0, 10)}
                  className="absolute inset-0 bg-preview-border dark:bg-preview-dark-border-strong"
                />
                <div
                  style={clip(1, 9)}
                  className="absolute inset-0 bg-preview-surface dark:bg-preview-dark-surface"
                />
              </div>
            ) : null}
            <nav
              aria-label="Contents"
              className={cn("relative flex", narrow ? "flex-row justify-between" : "flex-col")}
            >
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  ref={(node) => {
                    itemRefs.current[section.id] = node;
                  }}
                  type="button"
                  aria-current={isOn(section.id) ? "location" : undefined}
                  onClick={() => scrollTo(section.id)}
                  className={cn(
                    "flex items-center rounded-[10px] outline-none [-webkit-tap-highlight-color:transparent]",
                    narrow ? "h-8 px-1.5" : "h-9 px-3",
                  )}
                >
                  <span
                    style={{ width: narrow ? Math.round(section.toc * 0.7) : section.toc }}
                    className={cn(
                      "block h-2.5 rounded-full transition-colors duration-200",
                      isOn(section.id)
                        ? "bg-black/[0.3] dark:bg-white/[0.4]"
                        : "bg-black/[0.1] dark:bg-white/[0.12]",
                    )}
                  />
                </button>
              ))}
            </nav>
          </div>
        </div>

        <article className="min-w-0 flex-1">
          {SECTIONS.map((section) => (
            <section
              key={section.id}
              data-section={section.id}
              ref={(node) => {
                sectionRefs.current[section.id] = node;
              }}
              className={cn(
                "border-t border-dashed pb-7 pt-6 transition-colors duration-300",
                isOn(section.id)
                  ? "border-[#bdbdbd] dark:border-preview-dark-skeleton"
                  : "border-preview-border dark:border-preview-dark-border-strong",
              )}
            >
              <div
                style={{ width: section.heading }}
                className={cn(
                  "h-4 max-w-full rounded-full transition-colors duration-300",
                  isOn(section.id)
                    ? "bg-[#d4d4d4] dark:bg-preview-dark-skeleton"
                    : "bg-preview-border dark:bg-preview-dark-surface-active",
                )}
              />
              <div className="mt-4 flex flex-col gap-2.5">
                {Array.from({ length: section.lines }, (_, index) => (
                  <div
                    key={index}
                    style={{ width: LINE_WIDTHS[(index + section.lines) % LINE_WIDTHS.length] }}
                    className={cn(
                      "h-2.5 rounded-full transition-colors duration-300",
                      isOn(section.id)
                        ? "bg-[#dcdcdc] dark:bg-preview-dark-border-strong"
                        : "bg-preview-border dark:bg-preview-dark-surface-active",
                    )}
                  />
                ))}
              </div>
            </section>
          ))}
          <div ref={bottomRef} className="h-px" />
        </article>
      </div>
    </>
  );
}
