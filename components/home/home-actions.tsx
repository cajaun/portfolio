"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { SITE } from "@/data/site";
import CajaunAvatar from "@/public/cajaun_minimalist_no_bg.png";

const BUTTON =
  "flex size-9 shrink-0 select-none items-center justify-center rounded-full bg-preview-surface-active text-preview-text-muted transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out will-change-transform hover:bg-preview-border hover:text-black hover:shadow-custom active:scale-[0.97] dark:bg-preview-dark-active dark:text-preview-dark-text-muted dark:hover:bg-preview-dark-border-strong dark:hover:text-white dark:hover:shadow-[0_0_0_1px_#ffffff14]";

const EASE = { ease: "easeInOut", duration: 0.35 } as const;

function ThemeIcon({ dark }: { dark: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="size-[18px]"
      fill="currentColor"
      strokeLinecap="round"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
    >
      <clipPath id="site-header-theme-clip">
        <motion.path
          initial={false}
          animate={{ y: dark ? 10 : 0, x: dark ? -12 : 0 }}
          transition={EASE}
          d="M0-5h30a1 1 0 0 0 9 13v24H0Z"
        />
      </clipPath>
      <g clipPath="url(#site-header-theme-clip)">
        <motion.circle
          cx="16"
          cy="16"
          initial={false}
          animate={{ r: dark ? 10 : 8 }}
          transition={EASE}
        />
        <motion.g
          initial={false}
          animate={{
            rotate: dark ? -100 : 0,
            scale: dark ? 0.5 : 1,
            opacity: dark ? 0 : 1,
          }}
          transition={EASE}
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M16 5.5v-4" />
          <path d="M16 30.5v-4" />
          <path d="M1.5 16h4" />
          <path d="M26.5 16h4" />
          <path d="m23.4 8.6 2.8-2.8" />
          <path d="m5.7 26.3 2.9-2.9" />
          <path d="m5.8 5.8 2.8 2.8" />
          <path d="m23.4 23.4 2.9 2.9" />
        </motion.g>
      </g>
    </svg>
  );
}

export default function HomeActions() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const dark = mounted && resolvedTheme === "dark";

  const scrollToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="flex min-h-9 w-full select-none items-center justify-between gap-2">
      <button
        aria-label="Back to top"
        className="size-9 shrink-0 select-none overflow-hidden rounded-full shadow-custom transition-transform duration-200 ease-out will-change-transform active:scale-[0.97]"
        onClick={scrollToTop}
        type="button"
      >
        <Image
          alt={`Photo of ${SITE.name}`}
          className="pointer-events-none h-full w-full scale-[1.1] select-none object-cover"
          draggable={false}
          quality={100}
          sizes="72px"
          src={CajaunAvatar}
        />
      </button>

      <button
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        className={BUTTON}
        onClick={() => setTheme(dark ? "light" : "dark")}
        type="button"
      >
        {mounted ? <ThemeIcon dark={dark} /> : null}
      </button>
    </div>
  );
}
