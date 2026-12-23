import { ArticlesIcon } from "@/components/ui/icons/articles";
import { ComponentsIcon } from "@/components/ui/icons/components";
import { RocketIcon } from "@/components/ui/icons/rocket";

export type WorkTabId = "articles" | "components" | "projects";

export type WorkItem = {
  title: string;
  date: string;
  description?: string;
  href: string;
  external?: boolean;
};

export const WORK_TABS = [
  {
    id: "articles" as const,
    name: "Articles",
    icon: <ArticlesIcon className="size-5" />,
  },
  {
    id: "components" as const,
    name: "Components",
    icon: <ComponentsIcon className="size-5" />,
  },
  {
    id: "projects" as const,
    name: "Projects",
    icon: <RocketIcon className="size-5" />,
  },
] as const;

export const COMPONENT_ITEMS: WorkItem[] = [
  {
    title: "Navigation Menu",
    description: "One panel that follows the pointer",
    date: "November 29, 2026",
    href: "/work/navigation-menu",
  },
  {
    title: "3D Bookshelf",
    description: "Books you can pick up and move",
    date: "November 15, 2026",
    href: "/work/bookshelf",
  },
  {
    title: "Adaptive Header",
    description: "A header that makes room as you scroll",
    date: "October 17, 2026",
    href: "/work/adaptive-header",
  },
  {
    title: "Morphing Chart",
    description: "A chart that morphs between ranges",
    date: "September 20, 2026",
    href: "/work/morphing-chart",
  },
  {
    title: "Card Grid",
    description: "Cards from equal columns to masonry",
    date: "May 29, 2026",
    href: "/work/card-grid",
  },
  {
    title: "Table of Contents",
    description: "Highlights the section you're reading",
    date: "April 17, 2026",
    href: "/work/table-of-contents",
  },
  {
    title: "Modal Portal Layer",
    description: "Modals rendered above the page",
    date: "April 15, 2026",
    href: "/work/modal-portal-layer",
  },
];

export const PROJECT_ITEMS: WorkItem[] = [
  {
    title: "Laminar",
    description: "Morphing text for React Native",
    date: "April 03, 2026",
    href: "https://laminar.cajaun.com",
    external: true,
  },
  {
    title: "Morpheus",
    description: "A dynamic tray for React Native",
    date: "February 27, 2026",
    href: "https://github.com/cajaun/morpheus",
    external: true,
  },
  {
    title: "Varse",
    description: "Find the film and scene from any clip",
    date: "August 23, 2025",
    href: "https://varse.app",
    external: true,
  },
  {
    title: "RankedOut",
    description: "Reviews of Jamaican professors and dorms",
    date: "August 20, 2023",
    href: "https://rankedout.com",
    external: true,
  },
];
