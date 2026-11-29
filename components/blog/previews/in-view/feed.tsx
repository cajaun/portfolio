"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  SkeletonBlock,
  SkeletonLine,
} from "@/components/blog/previews/grids/shared/primitives";
import { cn } from "@/lib/utils";

export type Margin = { top: string; bottom: string };

export type FeedProps = {
  rootRef: RefObject<HTMLDivElement>;
  margin?: Margin;
  threshold?: number;
  reveal?: "none" | "every" | "once";
  showRatio?: boolean;
  showRoot?: boolean;
  active?: "map" | "entries" | null;
  sentinel?: { preload: number } | null;
  initialCount?: number;
  maxCount?: number;
  viewportRoot?: boolean;
};

const STEPS = Array.from({ length: 21 }, (_, index) => index / 20);
const MEDIA_HEIGHTS = [128, 96, 160, 112, 144, 104];
const LOAD_DELAY = 900;
const BATCH = 4;

function toPixels(value: string, height: number) {
  const number = parseFloat(value);
  if (Number.isNaN(number)) return 0;
  return value.trim().endsWith("%") ? (number / 100) * height : number;
}

function Post({
  index,
  ratio,
  showRatio,
  visible,
  active,
}: {
  index: number;
  ratio: number;
  showRatio: boolean;
  visible: boolean;
  active: boolean;
}) {
  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: `translateY(${visible ? 0 : 16}px)`,
        transition:
          "opacity 400ms cubic-bezier(0.23, 1, 0.32, 1), transform 400ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 200ms ease-out",
      }}
      className={cn(
        "relative flex flex-col gap-2.5 rounded-xl border border-preview-border bg-preview-surface-muted p-3 dark:border-preview-dark-border-strong dark:bg-preview-dark-stage",
        active && "shadow-[0_0_0_2px_rgb(0_0_0/0.14)] dark:shadow-[0_0_0_2px_rgb(255_255_255/0.2)]",
      )}
    >
      <div className="flex items-center gap-2">
        <span className="block size-6 shrink-0 rounded-full bg-preview-border dark:bg-preview-dark-surface-active" />
        <SkeletonLine className="h-2.5 w-20" />
        {showRatio ? (
          <span className="ml-auto rounded-full bg-preview-surface px-2 py-0.5 text-[11px] font-medium tabular-nums text-preview-text shadow-custom dark:bg-preview-dark-surface dark:text-preview-dark-text">
            {Math.round(ratio * 100)}%
          </span>
        ) : null}
      </div>
      <SkeletonLine className="h-2.5 w-4/5" />
      <div
        className="relative overflow-hidden rounded-lg"
        style={{ height: MEDIA_HEIGHTS[index % MEDIA_HEIGHTS.length] }}
      >
        <SkeletonBlock className="absolute inset-0 rounded-lg" />
        {active ? (
          <span className="absolute inset-x-2 bottom-2 h-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
            <span
              style={{ animation: "feed-progress 4s linear infinite" }}
              className="block h-full w-full origin-left rounded-full bg-black/40 dark:bg-white/50"
            />
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function Feed({
  rootRef,
  margin = { top: "0px", bottom: "0px" },
  threshold = 0,
  reveal = "none",
  showRatio = false,
  showRoot = false,
  active = null,
  sentinel = null,
  initialCount = 6,
  maxCount = 18,
  viewportRoot = false,
}: FeedProps) {
  const [count, setCount] = useState(initialCount);
  const [ratios, setRatios] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState<Set<number>>(() => new Set());
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [rootHeight, setRootHeight] = useState(448);

  const postRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const ratioMap = useRef(new Map<number, number>());
  const loadingRef = useRef(false);

  const rootMargin = `${margin.top} 0px ${margin.bottom} 0px`;

  useEffect(() => {
    setRevealed(new Set());
    setActiveIndex(null);
    ratioMap.current.clear();
  }, [reveal, threshold, rootMargin, active]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const update = () => setRootHeight(root.clientHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, [rootRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const changes: Record<number, number> = {};
        let latest: number | null = null;

        for (const entry of entries) {
          const index = Number((entry.target as HTMLElement).dataset.index);
          const ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
          changes[index] = ratio;
          ratioMap.current.set(index, ratio);

          if (entry.isIntersecting) latest = index;

          if (reveal === "none") continue;
          const shown = entry.isIntersecting && ratio >= threshold;

          if (shown) {
            setRevealed((current) => new Set(current).add(index));
            if (reveal === "once") observer.unobserve(entry.target);
          } else if (reveal === "every") {
            setRevealed((current) => {
              const next = new Set(current);
              next.delete(index);
              return next;
            });
          }
        }

        setRatios((current) => ({ ...current, ...changes }));

        if (active === "entries" && latest !== null) setActiveIndex(latest);

        if (active === "map") {
          let top: { index: number; ratio: number } | null = null;
          ratioMap.current.forEach((ratio, index) => {
            if (ratio > 0 && (!top || ratio > top.ratio)) top = { index, ratio };
          });
          setActiveIndex(top ? (top as { index: number }).index : null);
        }
      },
      { root: viewportRoot ? null : root, rootMargin, threshold: STEPS },
    );

    postRefs.current.slice(0, count).forEach((node) => {
      if (node) observer.observe(node);
    });

    return () => observer.disconnect();
  }, [rootRef, rootMargin, threshold, reveal, active, count, viewportRoot]);

  const loadMore = useCallback(() => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setTimeout(() => {
      setCount((current) => Math.min(current + BATCH, maxCount));
      loadingRef.current = false;
      setLoading(false);
    }, LOAD_DELAY);
  }, [maxCount]);

  useEffect(() => {
    const root = rootRef.current;
    const target = sentinelRef.current;
    if (!sentinel || !root || !target || count >= maxCount) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore();
      },
      { root, rootMargin: `0px 0px ${sentinel.preload}px 0px` },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [rootRef, sentinel, count, maxCount, loadMore]);

  const bandTop = -toPixels(margin.top, rootHeight);
  const bandHeight =
    rootHeight + toPixels(margin.top, rootHeight) + toPixels(margin.bottom, rootHeight);

  return (
    <>
      <style>{"@keyframes feed-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}"}</style>
      {showRoot && !viewportRoot ? (
        <div aria-hidden="true" className="pointer-events-none sticky top-0 z-20 h-0">
          <div
            style={{ top: bandTop, height: Math.max(bandHeight, 0) }}
            className="absolute inset-x-1.5 rounded-[14px] border border-black/20 bg-black/[0.03] transition-[top,height] duration-300 dark:border-white/25 dark:bg-white/[0.04]"
          >
            <span className="absolute right-2 top-2 rounded-full bg-preview-text px-2 py-0.5 text-[11px] font-medium text-preview-surface dark:bg-preview-dark-text dark:text-preview-dark-stage">
              root
            </span>
          </div>
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-[26rem] flex-col gap-3 px-4 pb-10 pt-4 sm:px-0">
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            data-index={index}
            ref={(node) => {
              postRefs.current[index] = node;
            }}
          >
            <Post
              index={index}
              ratio={ratios[index] ?? 0}
              showRatio={showRatio}
              visible={reveal === "none" || revealed.has(index)}
              active={activeIndex === index}
            />
          </div>
        ))}

        {sentinel ? (
          <div ref={sentinelRef} className="flex h-10 items-center justify-center">
            {count >= maxCount ? (
              <SkeletonLine className="h-2 w-16" />
            ) : (
              <span
                className={cn(
                  "flex gap-1.5 transition-opacity duration-200",
                  loading ? "opacity-100" : "opacity-0",
                )}
              >
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    style={{ animationDelay: `${dot * 150}ms` }}
                    className="block size-1.5 animate-pulse rounded-full bg-preview-text-muted dark:bg-preview-dark-text-muted"
                  />
                ))}
              </span>
            )}
          </div>
        ) : null}
      </div>
    </>
  );
}
