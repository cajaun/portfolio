"use client";

import type { ReactNode, RefObject } from "react";
import PreviewCard from "@/components/blog/previews/shared/preview-card";
import {
  FooterRow,
  PreviewFootnote,
  SkeletonLine,
  Stage,
} from "@/components/blog/previews/grids/shared/primitives";
import {
  BrandMark,
  HeaderSkeleton,
} from "@/components/blog/previews/adaptive-header/adaptive-header-preview";
import { AnimatedTabs } from "@/components/ui/tabs/tabs";
import { cn } from "@/lib/utils";

export function SkeletonHeaderBar({ sticky = false }: { sticky?: boolean }) {
  return (
    <div
      className={cn(
        "pointer-events-none z-30 h-[74px] px-4 pt-3.5 sm:px-8",
        sticky ? "sticky top-0" : "relative",
      )}
    >
      <div className="mx-auto flex h-[60px] w-full max-w-[72rem] items-center gap-7 rounded-[18px] border border-black/10 bg-white/[0.72] pr-2.5 pl-3.5 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.08)] inset-ring inset-ring-black/5 backdrop-blur-[8px] dark:border-white/10 dark:bg-[rgb(22_22_24/0.3)] dark:shadow-[0_18px_40px_-18px_rgb(0_0_0/0)] dark:inset-ring-white/5 max-[520px]:pr-2 max-[520px]:pl-3">
        <div className="flex items-center gap-[9px]">
          <BrandMark />
          <HeaderSkeleton className="h-2.5 w-14" />
        </div>
        <div className="ml-auto hidden items-center gap-6 sm:flex">
          <HeaderSkeleton className="h-2.5 w-8" />
          <HeaderSkeleton className="h-2.5 w-9" />
          <HeaderSkeleton className="h-2.5 w-10" />
          <span className="-mr-0.5 -ml-1 inline-flex h-[34px] items-center rounded-[10px] bg-black/[0.04] px-[11px] dark:bg-white/[0.04]">
            <HeaderSkeleton className="h-2.5 w-10" />
          </span>
        </div>
        <span className="ml-auto flex size-[38px] flex-col items-center justify-center gap-[5px] rounded-[11px] bg-black/[0.06] sm:hidden dark:bg-white/[0.06]">
          <span className="block h-[1.5px] w-3.5 rounded-full bg-preview-text dark:bg-white" />
          <span className="block h-[1.5px] w-3.5 rounded-full bg-preview-text dark:bg-white" />
        </span>
      </div>
    </div>
  );
}

export function PageTitleSkeleton() {
  return (
    <div className="mx-auto max-w-[21rem] text-center">
      <SkeletonLine className="mx-auto h-6 w-36" />
      <SkeletonLine className="mx-auto mt-3 h-3 w-56 max-w-full" />
      <SkeletonLine className="mx-auto mt-2 h-3 w-40 max-w-full" />
    </div>
  );
}

export function SkeletonPagePreview({
  footer,
  footnote,
  children,
  scrollable = false,
  scrollContainerRef,
}: {
  footer: ReactNode;
  footnote?: string;
  children: ReactNode;
  scrollable?: boolean;
  scrollContainerRef?: RefObject<HTMLDivElement>;
}) {
  return (
    <PreviewCard
      full
      scrollable={scrollable}
      scrollContainerRef={scrollContainerRef}
      innerClassName={scrollable ? "!p-0" : "!h-[28rem] !overflow-hidden !p-0"}
      footer={<FooterRow>{footer}</FooterRow>}
      footnote={footnote ? <PreviewFootnote>{footnote}</PreviewFootnote> : undefined}
    >
      <Stage className="!py-0 sm:!py-0">
        <div className="relative -mx-4 min-h-[28rem] sm:-mx-8">{children}</div>
      </Stage>
    </PreviewCard>
  );
}

export function FooterTabs<T extends string>({
  tabs,
  selected,
  onSelect,
  label,
}: {
  tabs: readonly { id: T; name: string }[];
  selected: T;
  onSelect: (id: T) => void;
  label: string;
}) {
  return (
    <AnimatedTabs
      tabs={tabs}
      activeTabId={selected}
      onChange={(id) => onSelect(id as T)}
      scrollable={false}
      withBottomMargin={false}
      className="w-auto"
      scrollerClassName="items-center px-0"
      listClassName="items-center gap-0.5 rounded-full bg-preview-surface p-1 shadow-custom dark:bg-preview-dark-stage"
      tabClassName="h-7 rounded-full border-0 bg-transparent px-2.5 text-[13px] tracking-[-0.01em] shadow-none dark:bg-transparent"
      activeContainerClassName="pointer-events-none"
      activeListClassName="items-center gap-0.5 rounded-full bg-[lab(94.78%_0_0)] p-1 dark:bg-[lab(13.232%_0_0)]"
      activeTabClassName="h-7 rounded-full border-0 bg-transparent px-2.5 text-[13px] tracking-[-0.01em] shadow-none dark:bg-transparent"
      tabListLabel={label}
    />
  );
}
