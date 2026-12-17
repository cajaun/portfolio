"use client";

import { useEffect, useRef, useState } from "react";
import ArticleActions from "@/components/blog/article-actions";
import HomeActions from "@/components/home/home-actions";

const BAR = 64;
const TITLE_SELECTOR = "[data-scroll-title], .blog-content h2";

export default function SiteHeader({
  actions = false,
}: {
  actions?: boolean | "home";
}) {
  const [titles, setTitles] = useState<string[]>([]);
  const [active, setActive] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(TITLE_SELECTOR));
    setTitles(nodes.map((node) => node.textContent?.trim() ?? ""));

    let frame = 0;
    let wasActive = false;

    const update = () => {
      frame = 0;
      let progress = 0;

      const scrollY = window.scrollY;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;

      for (const node of nodes) {
        const pageTop = node.getBoundingClientRect().top + scrollY;
        const end = Math.min(pageTop, maxScroll);
        const start = Math.max(end - BAR, 0);
        if (end <= start) continue;
        progress += Math.min(
          Math.max((scrollY - start) / (end - start), 0),
          1,
        );
      }

      if (columnRef.current) {
        columnRef.current.style.transform = `translateY(${(1 - progress) * BAR}px)`;
      }

      const isActive = progress > 0;
      if (isActive !== wasActive) {
        wasActive = isActive;
        setActive(isActive);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <header className="site-header" data-active={active}>
      <div className="relative mx-auto flex h-full w-full max-w-screen-sm items-center px-6">
        {actions ? (
          <div
            className="site-header-actions w-full"
            data-shown={active}
            inert={!active || undefined}
          >
            {actions === "home" ? <HomeActions /> : <ArticleActions />}
          </div>
        ) : null}

        <div
          aria-hidden={!active}
          className="pointer-events-none absolute inset-x-20 inset-y-0 overflow-hidden"
        >
          <div
            ref={columnRef}
            className="absolute inset-x-0 top-0 will-change-transform"
            style={{ transform: `translateY(${BAR}px)` }}
          >
            {titles.map((title, position) => (
              <div
                key={`${title}-${position}`}
                style={{ height: BAR }}
                className="flex items-center justify-center"
              >
                <span className="block max-w-full truncate text-base font-medium leading-6 text-black dark:text-white">
                  {title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
