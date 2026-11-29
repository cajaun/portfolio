"use client";

import { useRef, useState, type ReactNode } from "react";
import PreviewCard from "@/components/blog/previews/shared/preview-card";
import { AnimatedTabs } from "@/components/ui/tabs/tabs";
import {
  FooterRow,
  PreviewFootnote,
  Stage,
  SurfaceButton,
} from "@/components/blog/previews/grids/shared/primitives";
import { SkeletonContent } from "@/components/blog/previews/adaptive-header/adaptive-header-preview";
import {
  MENUS,
  NavigationMenu,
  type MenuId,
  type NavigationMenuProps,
} from "./navigation-menu";

type MenuOptions = Omit<NavigationMenuProps, "open" | "onOpenChange">;

function MenuStage({
  open,
  onOpenChange,
  ...options
}: MenuOptions & {
  open: MenuId | null;
  onOpenChange: (id: MenuId | null) => void;
}) {
  const navRef = useRef<HTMLDivElement>(null);

  return (
    <Stage className="!py-0 sm:!py-0">
      <div
        className="relative -mx-4 min-h-[30rem] sm:-mx-8"
        onPointerDown={(event) => {
          if (!navRef.current?.contains(event.target as Node)) onOpenChange(null);
        }}
      >
        <div className="relative z-30 h-[74px] px-4 pt-3.5 sm:px-8">
          <div ref={navRef}>
            <NavigationMenu open={open} onOpenChange={onOpenChange} {...options} />
          </div>
        </div>
        <div className="relative z-0">
          <SkeletonContent compact />
        </div>
      </div>
    </Stage>
  );
}

function MenuTabs({
  selected,
  onSelect,
}: {
  selected: MenuId;
  onSelect: (id: MenuId) => void;
}) {
  return (
    <AnimatedTabs
      tabs={MENUS.map((menu) => ({ id: menu.id, name: menu.name }))}
      activeTabId={selected}
      onChange={(id) => onSelect(id as MenuId)}
      scrollable={false}
      withBottomMargin={false}
      className="w-auto"
      scrollerClassName="items-center px-0"
      listClassName="items-center gap-0.5 rounded-full bg-preview-surface p-1 shadow-custom dark:bg-preview-dark-stage"
      tabClassName="h-7 rounded-full border-0 bg-transparent px-2.5 text-[13px] tracking-[-0.01em] shadow-none dark:bg-transparent"
      activeContainerClassName="pointer-events-none"
      activeListClassName="items-center gap-0.5 rounded-full bg-[lab(94.78%_0_0)] p-1 dark:bg-[lab(13.232%_0_0)]"
      activeTabClassName="h-7 rounded-full border-0 bg-transparent px-2.5 text-[13px] tracking-[-0.01em] shadow-none dark:bg-transparent"
      tabListLabel="Open menu"
    />
  );
}

function useMenuState(initial: MenuId | null = "writing") {
  const [open, setOpen] = useState<MenuId | null>(initial);
  const [last, setLast] = useState<MenuId>(initial ?? "writing");

  const change = (id: MenuId | null) => {
    setOpen(id);
    if (id) setLast(id);
  };

  return { open, last, change };
}

function MenuPreview({
  footer,
  footnote,
  children,
}: {
  footer: ReactNode;
  footnote?: string;
  children: ReactNode;
}) {
  return (
    <PreviewCard
      full
      innerClassName="!h-[28rem] !overflow-hidden !p-0"
      footer={<FooterRow>{footer}</FooterRow>}
      footnote={footnote ? <PreviewFootnote>{footnote}</PreviewFootnote> : undefined}
    >
      {children}
    </PreviewCard>
  );
}

function TabbedPreview({
  footnote,
  ...options
}: MenuOptions & { footnote?: string }) {
  const menu = useMenuState();

  return (
    <MenuPreview
      footnote={footnote}
      footer={<MenuTabs selected={menu.last} onSelect={menu.change} />}
    >
      <MenuStage open={menu.open} onOpenChange={menu.change} {...options} />
    </MenuPreview>
  );
}

export function NavigationMenuPreview() {
  return <TabbedPreview />;
}

export function NavigationStatePreview() {
  return (
    <TabbedPreview
      showPill={false}
      sharePanel={false}
      fadePanels={false}
      footnote="One value picks the menu. Nothing animates yet"
    />
  );
}

export function NavigationPillPreview() {
  return (
    <TabbedPreview
      showPanel={false}
      footnote="Hover the row, or pick a trigger in the footer"
    />
  );
}

export function NavigationPanelPreview() {
  return (
    <TabbedPreview
      crossfade={false}
      footnote="The panel stops at the edge of the bar. The notch keeps going to the trigger"
    />
  );
}

export function NavigationClipPreview() {
  return (
    <TabbedPreview
      crossfade={false}
      revealBox
      footnote="The box stays the size of the largest menu. The clip shows the part you need"
    />
  );
}

export function NavigationCrossfadePreview() {
  return (
    <TabbedPreview footnote="The links fade toward the side the panel is moving" />
  );
}

export function NavigationIntentPreview() {
  const menu = useMenuState(null);
  const [delays, setDelays] = useState(false);

  return (
    <MenuPreview
      footnote="Sweep across the row, then move down into the panel"
      footer={
        <>
          <SurfaceButton active={!delays} onClick={() => setDelays(false)}>
            Without delays
          </SurfaceButton>
          <SurfaceButton active={delays} onClick={() => setDelays(true)}>
            With delays
          </SurfaceButton>
        </>
      }
    >
      <MenuStage open={menu.open} onOpenChange={menu.change} delays={delays} />
    </MenuPreview>
  );
}

export function NavigationReopenPreview() {
  const menu = useMenuState("work");

  return (
    <MenuPreview
      footnote="Close the menu, then open the other one. The panel starts under its trigger"
      footer={
        <>
          <SurfaceButton
            active={menu.open === "work"}
            onClick={() => menu.change("work")}
          >
            Work
          </SurfaceButton>
          <SurfaceButton
            active={menu.open === "about"}
            onClick={() => menu.change("about")}
          >
            About
          </SurfaceButton>
          <SurfaceButton active={menu.open === null} onClick={() => menu.change(null)}>
            Close
          </SurfaceButton>
        </>
      }
    >
      <MenuStage open={menu.open} onOpenChange={menu.change} />
    </MenuPreview>
  );
}

export function NavigationMenuComponentPreview() {
  return <TabbedPreview />;
}
