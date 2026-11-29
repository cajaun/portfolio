"use client";

import { useRef, useState } from "react";
import { SurfaceButton } from "@/components/blog/previews/grids/shared/primitives";
import {
  FooterTabs,
  SkeletonHeaderBar,
  SkeletonPagePreview,
} from "@/components/blog/previews/shared/skeleton-page";
import { ScrollSpy, type ScrollSpyHandle, type ScrollSpyProps } from "./scroll-spy";

type SpyOptions = Omit<ScrollSpyProps, "rootRef" | "controlRef">;

function SpyPage({
  rootRef,
  options,
  controlRef,
}: {
  rootRef: React.RefObject<HTMLDivElement>;
  options: SpyOptions;
  controlRef?: React.RefObject<ScrollSpyHandle | null>;
}) {
  return (
    <>
      <SkeletonHeaderBar sticky />
      <div className="h-4" />
      <ScrollSpy rootRef={rootRef} controlRef={controlRef} {...options} />
    </>
  );
}

function ButtonsPreview({ footnote, options }: { footnote?: string; options: SpyOptions }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<ScrollSpyHandle | null>(null);

  return (
    <SkeletonPagePreview
      scrollable
      scrollContainerRef={rootRef}
      footnote={footnote}
      footer={
        <>
          <SurfaceButton onClick={() => controlRef.current?.go(-1)}>Previous section</SurfaceButton>
          <SurfaceButton onClick={() => controlRef.current?.go(1)}>Next section</SurfaceButton>
        </>
      }
    >
      <SpyPage rootRef={rootRef} controlRef={controlRef} options={options} />
    </SkeletonPagePreview>
  );
}

function TabsPreview<T extends string>({
  tabs,
  initial,
  label,
  footnote,
  base,
}: {
  tabs: readonly { id: T; name: string; props: SpyOptions }[];
  initial: T;
  label: string;
  footnote?: string;
  base?: SpyOptions;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<T>(initial);
  const active = tabs.find((tab) => tab.id === selected) ?? tabs[0];

  return (
    <SkeletonPagePreview
      scrollable
      scrollContainerRef={rootRef}
      footnote={footnote}
      footer={
        <FooterTabs tabs={tabs} selected={selected} onSelect={setSelected} label={label} />
      }
    >
      <SpyPage rootRef={rootRef} options={{ ...base, ...active.props }} />
    </SkeletonPagePreview>
  );
}

export function SpyOverviewPreview() {
  return <ButtonsPreview options={{}} />;
}

export function SpyVisiblePreview() {
  return (
    <ButtonsPreview
      footnote="Each section inside the root lights up its entry in the contents"
      options={{ mode: "visible", highlight: "none" }}
    />
  );
}

export function SpyLinePreview() {
  return (
    <TabsPreview
      label="Root"
      initial="line"
      footnote="Scroll the page inside the card"
      base={{ highlight: "none", bottomFix: false, lockOnClick: false }}
      tabs={[
        { id: "root", name: "Whole root", props: { mode: "visible" } },
        { id: "line", name: "Reading line", props: { mode: "line", showLine: true } },
      ]}
    />
  );
}

export function SpyHighlightPreview() {
  return (
    <TabsPreview
      label="Highlight"
      initial="slide"
      footnote="Scroll the page, or pick a section in the contents"
      base={{ bottomFix: false }}
      tabs={[
        { id: "jump", name: "Jump", props: { highlight: "jump" } },
        { id: "slide", name: "Slide", props: { highlight: "slide" } },
      ]}
    />
  );
}

export function SpyBottomPreview() {
  return (
    <TabsPreview
      label="Last section"
      initial="without"
      footnote="Scroll to the bottom of the page"
      base={{ showLine: true }}
      tabs={[
        { id: "without", name: "Without fix", props: { bottomFix: false } },
        { id: "with", name: "With fix", props: { bottomFix: true } },
      ]}
    />
  );
}

export function SpyClickPreview() {
  return (
    <TabsPreview
      label="Clicking the contents"
      initial="follow"
      footnote="From the top of the page, pick a section near the end of the contents"
      tabs={[
        { id: "follow", name: "Follow the observer", props: { lockOnClick: false } },
        { id: "lock", name: "Lock while scrolling", props: { lockOnClick: true } },
      ]}
    />
  );
}
