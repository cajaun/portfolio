"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SurfaceButton } from "@/components/blog/previews/grids/shared/primitives";
import {
  FooterTabs,
  PageTitleSkeleton,
  SkeletonHeaderBar,
  SkeletonPagePreview,
} from "@/components/blog/previews/shared/skeleton-page";
import { CARD_IDS, GridBoard, type CardId, type GridBoardProps } from "./grid-board";

function GridPage({ children }: { children: ReactNode }) {
  return (
    <>
      <SkeletonHeaderBar sticky />
      <div className="px-4 pb-16 pt-8 sm:px-8">
        <PageTitleSkeleton />
        <div className="mx-auto mt-8 w-full max-w-[34rem]">{children}</div>
      </div>
    </>
  );
}

function TabbedGridPreview<T extends string>({
  tabs,
  initial,
  label,
  footnote,
  board,
}: {
  tabs: readonly { id: T; name: string; props: GridBoardProps }[];
  initial: T;
  label: string;
  footnote?: string;
  board?: GridBoardProps;
}) {
  const [selected, setSelected] = useState<T>(initial);
  const active = tabs.find((tab) => tab.id === selected) ?? tabs[0];

  return (
    <SkeletonPagePreview
      scrollable
      footnote={footnote}
      footer={
        <FooterTabs
          tabs={tabs}
          selected={selected}
          onSelect={setSelected}
          label={label}
        />
      }
    >
      <GridPage>
        <GridBoard {...board} {...active.props} />
      </GridPage>
    </SkeletonPagePreview>
  );
}

const FEATURED = { 1: { columns: 2, rows: 2 } } as const;

export function GridOverviewPreview() {
  return (
    <TabbedGridPreview
      label="Layout pattern"
      initial="bento"
      tabs={[
        { id: "grid", name: "Grid", props: {} },
        { id: "bento", name: "Bento", props: { spans: FEATURED } },
        { id: "masonry", name: "Masonry", props: { masonry: true, varied: true } },
      ]}
    />
  );
}

export function GridTracksPreview() {
  return (
    <TabbedGridPreview
      label="Column count"
      initial="three"
      footnote="Each column takes one equal share of the row"
      tabs={[
        { id: "two", name: "Two", props: { columns: 2 } },
        { id: "three", name: "Three", props: { columns: 3 } },
        { id: "four", name: "Four", props: { columns: 4 } },
      ]}
    />
  );
}

export function GridFloorPreview() {
  return (
    <TabbedGridPreview
      label="Container width"
      initial="wide"
      footnote="The cards keep a 110px floor, so the column count follows the width"
      board={{ floor: 110 }}
      tabs={[
        { id: "narrow", name: "Narrow", props: { width: "55%" } },
        { id: "medium", name: "Medium", props: { width: "78%" } },
        { id: "wide", name: "Wide", props: { width: "100%" } },
      ]}
    />
  );
}

export function GridGapPreview() {
  return (
    <TabbedGridPreview
      label="Gap"
      initial="twelve"
      footnote="The container sets the spacing, and the cards carry no margins"
      tabs={[
        { id: "none", name: "No gap", props: { gap: 0 } },
        { id: "twelve", name: "12px", props: { gap: 12 } },
        { id: "twentyfour", name: "24px", props: { gap: 24 } },
      ]}
    />
  );
}

export function GridSpanPreview() {
  return (
    <TabbedGridPreview
      label="Card spans"
      initial="featured"
      footnote="The first card spans two columns and two rows"
      tabs={[
        { id: "equal", name: "Equal", props: {} },
        { id: "featured", name: "Featured", props: { spans: FEATURED } },
      ]}
    />
  );
}

export function GridDensePreview() {
  return (
    <TabbedGridPreview
      label="Placement"
      initial="row"
      footnote="The numbers follow the source order. Dense packing moves card 6 ahead of card 5"
      board={{ numbered: true, spans: { 2: { columns: 2 }, 5: { columns: 2 } } }}
      tabs={[
        { id: "row", name: "Row flow", props: {} },
        { id: "dense", name: "Dense", props: { dense: true } },
      ]}
    />
  );
}

export function GridMasonryPreview() {
  return (
    <TabbedGridPreview
      label="Packing"
      initial="rows"
      footnote="Rows line cards up across, and columns stack each card under the shortest column"
      board={{ varied: true, numbered: true }}
      tabs={[
        { id: "rows", name: "Rows", props: {} },
        { id: "columns", name: "Columns", props: { masonry: true } },
      ]}
    />
  );
}

export function GridMediaPreview() {
  const [mode, setMode] = useState<"unreserved" | "reserved">("unreserved");
  const [loaded, setLoaded] = useState<Partial<Record<CardId, boolean>>>({});
  const [run, setRun] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    setLoaded({});
    timers.current = CARD_IDS.map((id, index) =>
      setTimeout(
        () => setLoaded((current) => ({ ...current, [id]: true })),
        500 + index * 260,
      ),
    );
    return () => timers.current.forEach(clearTimeout);
  }, [mode, run]);

  const pick = (next: typeof mode) => {
    setMode(next);
    setRun((count) => count + 1);
  };

  return (
    <SkeletonPagePreview
      scrollable
      footnote="Pick a mode to load the images again"
      footer={
        <>
          <SurfaceButton active={mode === "unreserved"} onClick={() => pick("unreserved")}>
            Without ratio
          </SurfaceButton>
          <SurfaceButton active={mode === "reserved"} onClick={() => pick("reserved")}>
            With ratio
          </SurfaceButton>
        </>
      }
    >
      <GridPage>
        <GridBoard media={mode} loaded={loaded} animate={false} />
      </GridPage>
    </SkeletonPagePreview>
  );
}
