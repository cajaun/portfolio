"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { TextMorph } from "torph/react";
import { AnimatedBackground } from "@/components/ui/animated-background";
import type { WorkItem, WorkTabId } from "@/data/work";
import WorkItemPreview from "./work-item-preview";

const MotionLink = motion.create(Link);

const GAP = 8;

type ItemState = {
  first: boolean;
  order: number;
  reduce: boolean;
};

const OPEN = { type: "spring", duration: 0.4, bounce: 0 } as const;
const REVEAL = { duration: 0.6, ease: "easeInOut" } as const;
const SETTLE = 0.25;
const STAGGER = 0.09;

const ITEM_VARIANTS: Variants = {
  shown: ({ first, order, reduce }: ItemState) => ({
    height: "auto",
    marginTop: first ? 0 : GAP,
    opacity: 1,
    filter: "blur(0px)",
    y: 0,
    transition: reduce
      ? { duration: 0 }
      : {
          height: OPEN,
          marginTop: OPEN,
          default: { ...REVEAL, delay: SETTLE + order * STAGGER },
        },
  }),
  hidden: ({ reduce }: ItemState) => ({
    height: 0,
    marginTop: 0,
    opacity: 0,
    filter: "blur(10px)",
    y: 15,
    transition: reduce
      ? { duration: 0 }
      : {
          height: { ...OPEN, delay: 0.15 },
          marginTop: { ...OPEN, delay: 0.15 },
          default: { duration: 0.2, ease: "easeInOut" },
        },
  }),
};

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

type WorkItemListProps = {
  id?: string;
  tabId: WorkTabId;
  items: WorkItem[];
  limit: number;
  expanded: boolean;
};

export default function WorkItemList({
  id,
  tabId,
  items,
  limit,
  expanded,
}: WorkItemListProps) {
  const reduce = useReducedMotion() ?? false;

  return (
    <div className="px-6" id={id}>
      <AnimatedBackground
        enableHover
        hoverExitDelay={120}
        singleBackground
        containerClassName="flex flex-col"
        className="pointer-events-none rounded-xl bg-gray-300 dark:bg-[#2A2A2A]"
        transition={{
          type: "spring",
          bounce: 0,
          duration: 0.35,
        }}
      >
        {items.map((item, index) => {
          const shown = index < limit || expanded;
          const state: ItemState = {
            first: index === 0,
            order: Math.max(index - limit, 0),
            reduce,
          };

          return (
            <MotionLink
              key={`${tabId}-${item.title}`}
              data-id={`${tabId}-${item.title}`}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              aria-hidden={shown ? undefined : true}
              tabIndex={shown ? undefined : -1}
              custom={state}
              variants={ITEM_VARIANTS}
              initial={false}
              animate={shown ? "shown" : "hidden"}
              className="group -mx-2 block overflow-hidden rounded-xl [-webkit-tap-highlight-color:transparent]"
            >
              <div className="relative flex min-w-0 items-center gap-4 p-2 transition-[scale] duration-200 ease-out group-active:[scale:0.985]">
                <WorkItemPreview tabId={tabId} />

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex min-w-0 items-baseline justify-between gap-4">
                    <TextMorph className="block min-w-0 truncate font-medium">
                      {item.title}
                    </TextMorph>
                    <TextMorph className="shrink-0 font-medium leading-6 tracking-[-0.1px] text-gray-200 dark:text-gray-100">
                      {formatDate(item.date)}
                    </TextMorph>
                  </div>
                  {item.description ? (
                    <TextMorph className="block truncate font-medium leading-6 tracking-[-0.1px] text-gray-200 dark:text-gray-100">
                      {item.description}
                    </TextMorph>
                  ) : null}
                </div>
              </div>
            </MotionLink>
          );
        })}
      </AnimatedBackground>
    </div>
  );
}
