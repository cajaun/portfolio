"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatedTabs } from "./ui/tabs/tabs";
import type { PostSummary } from "@/data/blog";
import {
  COMPONENT_ITEMS,
  PROJECT_ITEMS,
  WORK_TABS,
  type WorkItem,
  type WorkTabId,
} from "@/data/work";
import MoreButton from "./work/more-button";
import WorkItemList from "./work/work-item-list";

const LIMIT = 4;

type WorkSectionProps = {
  posts: PostSummary[];
  id: string;
  title: string;
  animationDelay: string;
};

function getItemsForTab(activeTab: WorkTabId, posts: PostSummary[]): WorkItem[] {
  switch (activeTab) {
    case "articles":
      return posts.map((post) => ({
        title: post.title,
        date: post.publishedAt,
        description: post.blurb,
        href: `/blog/${post.slug}`,
      }));
    case "components":
      return COMPONENT_ITEMS;
    case "projects":
      return PROJECT_ITEMS;
    default:
      return [];
  }
}

export default function WorkSection({
  posts,
  id,
  title,
  animationDelay,
}: WorkSectionProps) {
  const [activeTab, setActiveTab] = useState<WorkTabId>("articles");
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const items = getItemsForTab(activeTab, posts);
  const canExpand = items.length > LIMIT;
  const anchorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (anchorTimer.current) clearTimeout(anchorTimer.current);
      document.documentElement.style.removeProperty("overflow-anchor");
    };
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    root.style.setProperty("overflow-anchor", "none");
    if (anchorTimer.current) clearTimeout(anchorTimer.current);
    anchorTimer.current = setTimeout(() => {
      root.style.removeProperty("overflow-anchor");
    }, 1600);
    setExpanded((value) => !value);
  };

  return (
    <>
      <div
        className="flex animate-slide-down-fade items-baseline justify-between px-6"
        style={{ animationDelay }}
      >
        <h2 id={id} data-scroll-title className="font-medium">
          {title}
        </h2>
        <MoreButton
          controls={listId}
          expanded={expanded}
          hidden={!canExpand}
          onToggle={toggle}
        />
      </div>

      <div className="my-4 animate-slide-down-fade" style={{ animationDelay }}>
        <div className="flex flex-col">
          <AnimatedTabs
            tabs={WORK_TABS}
            onChange={(tabId) => {
              setActiveTab(tabId as WorkTabId);
              setExpanded(false);
            }}
          />
          <WorkItemList
            id={listId}
            tabId={activeTab}
            items={items}
            limit={LIMIT}
            expanded={expanded}
          />
        </div>
      </div>
    </>
  );
}
