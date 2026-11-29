"use client";

import { useRef, useState } from "react";
import {
  FooterTabs,
  SkeletonHeaderBar,
  SkeletonPagePreview,
} from "@/components/blog/previews/shared/skeleton-page";
import { Feed, type FeedProps } from "./feed";

type FeedOptions = Omit<FeedProps, "rootRef">;

function FeedPreview<T extends string>({
  tabs,
  initial,
  label,
  footnote,
  feed,
}: {
  tabs: readonly { id: T; name: string; props: FeedOptions }[];
  initial: T;
  label: string;
  footnote?: string;
  feed?: FeedOptions;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<T>(initial);
  const active = tabs.find((tab) => tab.id === selected) ?? tabs[0];

  const select = (id: T) => {
    setSelected(id);
    rootRef.current?.scrollTo({ top: 0 });
  };

  return (
    <SkeletonPagePreview
      scrollable
      scrollContainerRef={rootRef}
      footnote={footnote}
      footer={
        <FooterTabs tabs={tabs} selected={selected} onSelect={select} label={label} />
      }
    >
      <SkeletonHeaderBar sticky />
      <Feed key={selected} rootRef={rootRef} {...feed} {...active.props} />
    </SkeletonPagePreview>
  );
}

const HEADER: FeedOptions["margin"] = { top: "-74px", bottom: "0px" };

export function FeedOverviewPreview() {
  return (
    <FeedPreview
      label="Feed behaviour"
      initial="all"
      footnote="Scroll the feed inside the card"
      feed={{ margin: HEADER, sentinel: { preload: 240 } }}
      tabs={[
        { id: "plain", name: "Plain", props: {} },
        {
          id: "all",
          name: "Observed",
          props: { reveal: "once", threshold: 0.2, active: "map" },
        },
      ]}
    />
  );
}

export function FeedRootPreview() {
  return (
    <FeedPreview
      label="Root"
      initial="viewport"
      footnote="Each post shows how much of it sits inside the root"
      feed={{ showRatio: true, showRoot: true }}
      tabs={[
        { id: "viewport", name: "Viewport", props: { viewportRoot: true } },
        { id: "container", name: "Scroll container", props: {} },
      ]}
    />
  );
}

export function FeedThresholdPreview() {
  return (
    <FeedPreview
      label="Threshold"
      initial="half"
      footnote="A post appears once its ratio reaches the threshold"
      feed={{ showRatio: true, reveal: "every", margin: HEADER }}
      tabs={[
        { id: "zero", name: "0", props: { threshold: 0 } },
        { id: "half", name: "0.5", props: { threshold: 0.5 } },
        { id: "full", name: "1", props: { threshold: 1 } },
      ]}
    />
  );
}

export function FeedMarginPreview() {
  return (
    <FeedPreview
      label="Root margin"
      initial="none"
      footnote="The band shows the root after the margin"
      feed={{ showRatio: true, showRoot: true }}
      tabs={[
        { id: "none", name: "0px", props: {} },
        { id: "header", name: "Below header", props: { margin: HEADER } },
        {
          id: "center",
          name: "Centre band",
          props: { margin: { top: "-30%", bottom: "-30%" } },
        },
      ]}
    />
  );
}

export function FeedOncePreview() {
  return (
    <FeedPreview
      label="Reveal"
      initial="every"
      footnote="Scroll down, then back up"
      feed={{ threshold: 0.25, margin: HEADER }}
      tabs={[
        { id: "every", name: "Each time", props: { reveal: "every" } },
        { id: "once", name: "Once", props: { reveal: "once" } },
      ]}
    />
  );
}

export function FeedActivePreview() {
  return (
    <FeedPreview
      label="Active post"
      initial="entries"
      footnote="The outlined post is the one the feed treats as active"
      feed={{ showRatio: true, margin: HEADER }}
      tabs={[
        { id: "entries", name: "Latest entries", props: { active: "entries" } },
        { id: "map", name: "Ratio map", props: { active: "map" } },
      ]}
    />
  );
}

export function FeedLoadPreview() {
  return (
    <FeedPreview
      label="Load more"
      initial="end"
      footnote="Scroll to the bottom of the feed"
      feed={{ margin: HEADER, initialCount: 4 }}
      tabs={[
        { id: "end", name: "At the end", props: { sentinel: { preload: 0 } } },
        { id: "early", name: "Early", props: { sentinel: { preload: 400 } } },
      ]}
    />
  );
}
