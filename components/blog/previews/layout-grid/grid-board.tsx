"use client";

import { LayoutGroup, motion, type Transition } from "framer-motion";
import { useId, type CSSProperties } from "react";
import {
  SkeletonBlock,
  SkeletonLine,
} from "@/components/blog/previews/grids/shared/primitives";
import { cn } from "@/lib/utils";

export const CARD_IDS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export type CardId = (typeof CARD_IDS)[number];

const CARD_HEIGHTS: Record<CardId, number> = {
  1: 128,
  2: 84,
  3: 112,
  4: 96,
  5: 136,
  6: 84,
  7: 104,
  8: 92,
};

const ROW_HEIGHT = 84;

export const layoutSpring: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 36,
  mass: 0.8,
};

export type GridSpan = { columns?: number; rows?: number };

export type GridBoardProps = {
  columns?: number;
  floor?: number;
  width?: string;
  gap?: number;
  spans?: Partial<Record<CardId, GridSpan>>;
  dense?: boolean;
  masonry?: boolean;
  varied?: boolean;
  numbered?: boolean;
  media?: "reserved" | "unreserved" | null;
  loaded?: Partial<Record<CardId, boolean>>;
  animate?: boolean;
};

function CardBody({
  id,
  numbered,
  media,
  loaded,
}: {
  id: CardId;
  numbered: boolean;
  media: GridBoardProps["media"];
  loaded: boolean;
}) {
  return (
    <>
      {media ? (
        <div
          className={cn(
            "relative mb-2.5 overflow-hidden rounded-lg",
            media === "reserved" ? "aspect-[4/3]" : "",
          )}
          style={media === "unreserved" ? { height: loaded ? undefined : 0 } : undefined}
        >
          {media === "reserved" ? (
            <div className="absolute inset-0 bg-preview-surface-active dark:bg-preview-dark-surface-muted" />
          ) : null}
          <div
            className={cn(
              "bg-preview-border transition-opacity duration-300 dark:bg-preview-dark-surface-active",
              media === "reserved" ? "absolute inset-0" : "aspect-[4/3] w-full",
            )}
            style={{ opacity: loaded ? 1 : 0 }}
          />
        </div>
      ) : null}
      <div className="flex h-5 items-center justify-between gap-2">
        <SkeletonLine className="h-2.5 w-3/5" />
        {numbered ? (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-preview-surface text-[11px] font-medium tabular-nums text-preview-text-muted shadow-custom dark:bg-preview-dark-surface dark:text-preview-dark-text-muted">
            {id}
          </span>
        ) : null}
      </div>
      <SkeletonLine className="mt-1.5 h-2 w-2/5 shrink-0" />
      {media ? null : (
        <div className="mt-auto shrink-0 pt-3">
          <SkeletonBlock className="h-4 w-full" />
        </div>
      )}
    </>
  );
}

function masonryColumns(columns: number, gap: number) {
  const heights = Array.from({ length: columns }, () => 0);
  const lists: CardId[][] = Array.from({ length: columns }, () => []);

  for (const id of CARD_IDS) {
    const shortest = heights.indexOf(Math.min(...heights));
    lists[shortest].push(id);
    heights[shortest] += CARD_HEIGHTS[id] + gap;
  }

  return lists;
}

export function GridBoard({
  columns = 3,
  floor,
  width = "100%",
  gap = 12,
  spans = {},
  dense = false,
  masonry = false,
  varied = false,
  numbered = false,
  media = null,
  loaded = {},
  animate = true,
}: GridBoardProps) {
  const group = useId();
  const transition = animate ? layoutSpring : { duration: 0 };

  const card = (id: CardId, style?: CSSProperties) => (
    <motion.div
      key={id}
      layoutId={`${group}-card-${id}`}
      layout
      transition={transition}
      style={{
        minHeight: varied ? CARD_HEIGHTS[id] : ROW_HEIGHT,
        borderRadius: 12,
        ...style,
      }}
      className="flex min-w-0 flex-col border border-preview-border bg-preview-surface-muted p-2.5 dark:border-preview-dark-border-strong dark:bg-preview-dark-stage"
    >
      <CardBody
        id={id}
        numbered={numbered}
        media={media}
        loaded={Boolean(loaded[id])}
      />
    </motion.div>
  );

  return (
    <LayoutGroup id={group}>
      <div style={{ width }} className="mx-auto">
        {masonry ? (
          <div className="flex items-start" style={{ gap }}>
            {masonryColumns(columns, gap).map((list, index) => (
              <div key={index} className="flex min-w-0 flex-1 flex-col" style={{ gap }}>
                {list.map((id) => card(id))}
              </div>
            ))}
          </div>
        ) : (
          <div
            className="grid items-start"
            style={{
              gap,
              gridAutoFlow: dense ? "row dense" : "row",
              gridTemplateColumns: floor
                ? `repeat(auto-fit, minmax(${floor}px, 1fr))`
                : `repeat(${columns}, minmax(0, 1fr))`,
              alignItems: varied ? "start" : "stretch",
            }}
          >
            {CARD_IDS.map((id) => {
              const span = spans[id];
              return card(id, {
                gridColumn: span?.columns ? `span ${span.columns}` : undefined,
                gridRow: span?.rows ? `span ${span.rows}` : undefined,
              });
            })}
          </div>
        )}
      </div>
    </LayoutGroup>
  );
}
