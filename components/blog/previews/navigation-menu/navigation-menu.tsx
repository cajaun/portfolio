"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "@/lib/utils";
import {
  BrandMark,
  HeaderSkeleton,
} from "@/components/blog/previews/adaptive-header/adaptive-header-preview";

export type MenuId = "work" | "writing" | "libraries" | "about";

type Menu = {
  id: MenuId;
  name: string;
  trigger: number;
  columns: 1 | 2;
  items: readonly (readonly [number, number])[];
};

export const MENUS: readonly Menu[] = [
  {
    id: "work",
    name: "Work",
    trigger: 32,
    columns: 2,
    items: [
      [64, 112],
      [52, 96],
      [72, 104],
      [48, 88],
    ],
  },
  {
    id: "writing",
    name: "Writing",
    trigger: 44,
    columns: 1,
    items: [
      [40, 120],
      [48, 104],
      [36, 128],
      [60, 96],
      [56, 112],
    ],
  },
  {
    id: "libraries",
    name: "Libraries",
    trigger: 52,
    columns: 1,
    items: [
      [72, 112],
      [84, 136],
      [56, 120],
      [64, 128],
    ],
  },
  {
    id: "about",
    name: "About",
    trigger: 36,
    columns: 1,
    items: [
      [60, 104],
      [48, 120],
    ],
  },
];

const MENU_INDEX = Object.fromEntries(
  MENUS.map((menu, index) => [menu.id, index]),
) as Record<MenuId, number>;

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const MOVE_MS = 300;
const PILL_MS = 250;
const FADE_MS = 200;
const OPEN_DELAY = 80;
const CLOSE_DELAY = 150;
const PANEL_GAP = 10;
const RADIUS = 16;
const POINTER = 10;

type Box = { left: number; top: number; width: number; height: number };
type Size = { w: number; h: number };

type Geometry = {
  navWidth: number;
  listWidth: number;
  listHeight: number;
  rowBottom: number;
  triggers: Record<MenuId, Box & { center: number }>;
  sizes: Record<MenuId, Size>;
};

function shownFallback(open: MenuId | null): MenuId {
  return open ?? "writing";
}

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function Bar({ width, active = false }: { width: number; active?: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{ width }}
      className={cn(
        "block h-2.5 shrink-0 rounded-full transition-colors duration-200",
        active
          ? "bg-black/[0.28] dark:bg-white/[0.34]"
          : "bg-black/[0.12] dark:bg-white/[0.14]",
      )}
    />
  );
}

function MenuItem({ title, text }: { title: number; text: number }) {
  return (
    <div className="flex items-center gap-3 rounded-xl p-2 transition-colors duration-200 [@media(hover:hover)]:hover:bg-preview-surface-muted dark:[@media(hover:hover)]:hover:bg-preview-dark-surface-muted">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-preview-border bg-preview-surface-muted dark:border-preview-dark-border-strong dark:bg-preview-dark-surface-muted">
        <span className="block size-4 rounded-[5px] bg-preview-border dark:bg-preview-dark-surface-active" />
      </span>
      <span className="flex flex-col gap-1.5">
        <span
          style={{ width: title }}
          className="block h-2.5 rounded-full bg-preview-border dark:bg-preview-dark-surface-active"
        />
        <span
          style={{ width: text }}
          className="block h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08]"
        />
      </span>
    </div>
  );
}

function MenuContent({ menu }: { menu: Menu }) {
  return (
    <div
      className={cn(
        "grid w-max gap-0.5 p-1.5",
        menu.columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1",
      )}
    >
      {menu.items.map(([title, text], index) => (
        <MenuItem key={index} title={title} text={text} />
      ))}
    </div>
  );
}

function PointerNotch({ style }: { style: CSSProperties }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: POINTER, height: POINTER, ...style }}
      className="absolute left-0 z-10 rounded-tl-[3px] border-l border-t border-preview-border bg-preview-surface dark:border-preview-dark-border-strong dark:bg-preview-dark-surface"
    />
  );
}

export type NavigationMenuProps = {
  open: MenuId | null;
  onOpenChange: (id: MenuId | null) => void;
  slidePill?: boolean;
  sharePanel?: boolean;
  crossfade?: boolean;
  revealBox?: boolean;
  showPill?: boolean;
  showPanel?: boolean;
  delays?: boolean;
  fadePanels?: boolean;
};

export function NavigationMenu({
  open,
  onOpenChange,
  slidePill = true,
  sharePanel = true,
  crossfade = true,
  revealBox = false,
  showPill = true,
  showPanel = true,
  delays = true,
  fadePanels = true,
}: NavigationMenuProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const triggerRefs = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({});
  const contentRefs = useRef<Partial<Record<MenuId, HTMLDivElement | null>>>({});
  const openTimer = useRef<ReturnType<typeof setTimeout>>();
  const closeTimer = useRef<ReturnType<typeof setTimeout>>();
  const hoverOpenedAt = useRef(0);

  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const [hovered, setHovered] = useState<MenuId | null>(null);

  const lastOpen = useRef<MenuId>(open ?? "writing");
  const prevOpen = useRef<MenuId | null>(open);
  const pillTarget = hovered ?? open;
  const prevPill = useRef<MenuId | null>(pillTarget);
  const lastPill = useRef<MenuId>(pillTarget ?? shownFallback(open));

  const shown = open ?? lastOpen.current;
  const panelInstant = prevOpen.current === null;
  const pillInstant = prevPill.current === null || !slidePill;

  useEffect(() => {
    if (open) lastOpen.current = open;
    prevOpen.current = open;
  }, [open]);

  useEffect(() => {
    prevPill.current = pillTarget;
    if (pillTarget) lastPill.current = pillTarget;
  }, [pillTarget]);

  const measure = useCallback(() => {
    const nav = navRef.current;
    const row = rowRef.current;
    const list = listRef.current;
    if (!nav || !row || !list) return;

    const navRect = nav.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const triggers = {} as Geometry["triggers"];
    const sizes = {} as Geometry["sizes"];

    for (const menu of MENUS) {
      const trigger = triggerRefs.current[menu.id];
      const content = contentRefs.current[menu.id];
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      triggers[menu.id] = {
        left: rect.left - listRect.left,
        top: rect.top - listRect.top,
        width: rect.width,
        height: rect.height,
        center: rect.left - navRect.left + rect.width / 2,
      };
      sizes[menu.id] = content
        ? { w: content.offsetWidth, h: content.offsetHeight }
        : { w: 0, h: 0 };
    }

    setGeometry({
      navWidth: navRect.width,
      listWidth: listRect.width,
      listHeight: listRect.height,
      rowBottom: rowRect.bottom - navRect.top,
      triggers,
      sizes,
    });
  }, []);

  useIsoLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    if (navRef.current) observer.observe(navRef.current);
    for (const menu of MENUS) {
      const content = contentRefs.current[menu.id];
      if (content) observer.observe(content);
    }
    return () => observer.disconnect();
  }, [measure, sharePanel, showPanel]);

  useEffect(
    () => () => {
      clearTimeout(openTimer.current);
      clearTimeout(closeTimer.current);
    },
    [],
  );

  const cancelClose = () => clearTimeout(closeTimer.current);

  const enterTrigger = (id: MenuId, event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    setHovered(id);
    cancelClose();
    clearTimeout(openTimer.current);

    if (open === null && delays) {
      openTimer.current = setTimeout(() => {
        hoverOpenedAt.current = performance.now();
        onOpenChange(id);
      }, OPEN_DELAY);
      return;
    }

    if (open === null) hoverOpenedAt.current = performance.now();

    onOpenChange(id);
  };

  const clickTrigger = (id: MenuId) => {
    clearTimeout(openTimer.current);
    if (open === id && performance.now() - hoverOpenedAt.current < 400) return;
    onOpenChange(open === id ? null : id);
  };

  const leaveNav = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    setHovered(null);
    clearTimeout(openTimer.current);
    if (!delays) {
      onOpenChange(null);
      return;
    }
    closeTimer.current = setTimeout(() => onOpenChange(null), CLOSE_DELAY);
  };

  const pillStyle = (): CSSProperties => {
    if (!geometry) return { opacity: 0 };
    const target = pillTarget ?? lastPill.current;
    const box = geometry.triggers[target];
    const right = geometry.listWidth - box.left - box.width;
    const bottom = geometry.listHeight - box.top - box.height;

    return {
      clipPath: `inset(${box.top}px ${right}px ${bottom}px ${box.left}px round 999px)`,
      opacity: pillTarget ? 1 : 0,
      transitionProperty: pillInstant ? "opacity" : "clip-path, opacity",
      transitionDuration: `${PILL_MS}ms`,
      transitionTimingFunction: EASE,
    };
  };

  const placement = (id: MenuId) => {
    if (!geometry) return null;
    const size = geometry.sizes[id];
    const center = geometry.triggers[id].center;
    const left = Math.min(
      Math.max(center - size.w / 2, 0),
      Math.max(geometry.navWidth - size.w, 0),
    );
    return { size, center, left };
  };

  const maxW = geometry ? Math.max(...MENUS.map((m) => geometry.sizes[m.id].w)) : 0;
  const maxH = geometry ? Math.max(...MENUS.map((m) => geometry.sizes[m.id].h)) : 0;
  const current = placement(shown);
  const size = current?.size ?? { w: maxW, h: maxH };
  const panelTop = geometry ? geometry.rowBottom + PANEL_GAP : 0;
  const isOpen = open !== null && geometry !== null;

  const moveTransition = (property: string) =>
    panelInstant ? "none" : `${property} ${MOVE_MS}ms ${EASE}`;

  const contentStyle = (id: MenuId): CSSProperties => {
    const active = id === shown;
    const offset = Math.sign(MENU_INDEX[id] - MENU_INDEX[shown]) * 8;
    return {
      opacity: active ? 1 : 0,
      transform: `translateX(${active ? 0 : offset}px)`,
      filter: active ? "blur(0px)" : "blur(2px)",
      transition:
        crossfade && !panelInstant
          ? `opacity ${FADE_MS}ms ${EASE}, transform ${MOVE_MS}ms ${EASE}, filter ${FADE_MS}ms ${EASE}`
          : "none",
    };
  };

  return (
    <div
      ref={navRef}
      className="relative"
      onPointerEnter={cancelClose}
      onPointerLeave={leaveNav}
      onKeyDown={(event) => {
        if (event.key === "Escape") onOpenChange(null);
      }}
    >
      <div
        ref={rowRef}
        className="group/nav relative z-20 mx-auto flex h-[60px] w-full max-w-[72rem] items-center gap-4 rounded-[18px] border border-black/10 bg-white/[0.72] pr-2.5 pl-3.5 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.08)] inset-ring inset-ring-black/5 backdrop-blur-[8px] dark:border-white/10 dark:bg-[rgb(22_22_24/0.3)] dark:shadow-[0_18px_40px_-18px_rgb(0_0_0/0)] dark:inset-ring-white/5 max-[520px]:pr-2 max-[520px]:pl-3"
      >
        <div className="flex shrink-0 items-center gap-[9px]">
          <BrandMark />
          <HeaderSkeleton className="hidden h-2.5 w-14 sm:block" />
        </div>

        <ul
          ref={listRef}
          className="relative ml-auto flex items-center"
          onPointerLeave={() => setHovered(null)}
        >
          {showPill ? (
            <span
              aria-hidden="true"
              style={pillStyle()}
              className="pointer-events-none absolute inset-0 rounded-full bg-black/[0.05] dark:bg-white/[0.08]"
            />
          ) : null}
          {MENUS.map((menu) => (
            <li key={menu.id} className="relative">
              <button
                ref={(node) => {
                  triggerRefs.current[menu.id] = node;
                }}
                type="button"
                aria-label={menu.name}
                aria-expanded={open === menu.id}
                aria-controls={`nav-menu-${menu.id}`}
                onPointerEnter={(event) => enterTrigger(menu.id, event)}
                onFocus={(event) => {
                  if (open === null) return;
                  if (!event.currentTarget.matches(":focus-visible")) return;
                  onOpenChange(menu.id);
                }}
                onClick={() => clickTrigger(menu.id)}
                className="flex h-8 items-center rounded-full px-2 outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-2 focus-visible:ring-black/10 sm:px-3 dark:focus-visible:ring-white/15"
              >
                <Bar
                  width={menu.trigger}
                  active={(showPill ? pillTarget : open) === menu.id}
                />
              </button>
            </li>
          ))}
        </ul>

      </div>

      {!showPanel ? null : sharePanel ? (
        <div
          aria-hidden={!isOpen}
          inert={!isOpen || undefined}
          style={{
            top: panelTop,
            width: maxW,
            height: maxH,
            transform: `translateX(${current?.left ?? 0}px)`,
            transition: moveTransition("transform"),
            visibility: geometry ? "visible" : "hidden",
          }}
          className="pointer-events-none absolute left-0 z-20"
        >
          <div
            style={{
              opacity: isOpen ? 1 : 0,
              transform: `translateY(${isOpen ? 0 : -4}px)`,
              transition: `opacity ${FADE_MS}ms ${EASE}, transform ${FADE_MS}ms ${EASE}`,
            }}
            className="absolute inset-0 [filter:drop-shadow(0_12px_24px_rgb(0_0_0/0.08))] dark:[filter:drop-shadow(0_12px_24px_rgb(0_0_0/0.5))]"
          >
            {revealBox ? (
              <div className="absolute inset-0 rounded-2xl bg-black/[0.04] dark:bg-white/[0.05]" />
            ) : null}

            <div
              style={{
                clipPath: `inset(0px ${maxW - size.w}px ${maxH - size.h}px 0px round ${RADIUS}px)`,
                transition: moveTransition("clip-path"),
              }}
              className="absolute inset-0 bg-preview-border dark:bg-preview-dark-border-strong"
            />
            <div
              style={{
                clipPath: `inset(1px ${maxW - size.w + 1}px ${maxH - size.h + 1}px 1px round ${RADIUS - 1}px)`,
                transition: moveTransition("clip-path"),
              }}
              className={cn(
                "absolute inset-0 bg-preview-surface dark:bg-preview-dark-surface",
                isOpen && "pointer-events-auto",
              )}
            >
              {MENUS.map((menu) => (
                <div
                  key={menu.id}
                  id={`nav-menu-${menu.id}`}
                  aria-hidden={menu.id !== shown}
                  inert={menu.id !== shown || undefined}
                  ref={(node) => {
                    contentRefs.current[menu.id] = node;
                  }}
                  style={contentStyle(menu.id)}
                  className="absolute left-0 top-0"
                >
                  <MenuContent menu={menu} />
                </div>
              ))}
            </div>
            <PointerNotch
              style={{
                top: -POINTER / 2,
                transform: `translateX(${(current?.center ?? 0) - (current?.left ?? 0) - POINTER / 2}px) rotate(45deg)`,
                transition: moveTransition("transform"),
              }}
            />
          </div>
        </div>
      ) : (
        MENUS.map((menu) => {
          const place = placement(menu.id);
          const visible = open === menu.id && place !== null;
          return (
            <div
              key={menu.id}
              aria-hidden={!visible}
              inert={!visible || undefined}
              style={{
                top: panelTop,
                transform: `translateX(${place?.left ?? 0}px) translateY(${visible ? 0 : -4}px)`,
                opacity: visible ? 1 : 0,
                transition: fadePanels
                  ? `opacity ${FADE_MS}ms ${EASE}, transform ${FADE_MS}ms ${EASE}`
                  : "none",
                visibility: geometry ? "visible" : "hidden",
              }}
              className={cn(
                "absolute left-0 z-20 [filter:drop-shadow(0_12px_24px_rgb(0_0_0/0.08))] dark:[filter:drop-shadow(0_12px_24px_rgb(0_0_0/0.5))]",
                visible ? "pointer-events-auto" : "pointer-events-none",
              )}
            >
              <div
                id={`nav-menu-${menu.id}`}
                ref={(node) => {
                  contentRefs.current[menu.id] = node;
                }}
                className="rounded-2xl border border-preview-border bg-preview-surface dark:border-preview-dark-border-strong dark:bg-preview-dark-surface"
              >
                <MenuContent menu={menu} />
              </div>
              {place ? (
                <PointerNotch
                  style={{
                    top: -POINTER / 2 + 0.5,
                    transform: `translateX(${place.center - place.left - POINTER / 2}px) rotate(45deg)`,
                  }}
                />
              ) : null}
            </div>
          );
        })
      )}
    </div>
  );
}
