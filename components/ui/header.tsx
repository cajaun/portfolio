"use client";

import CajaunAvatar from "@/public/cajaun_minimalist_no_bg.png";
import Image from "next/image";
import Link from "next/link";
import { animate, motion, useMotionValue } from "framer-motion";
import { useTheme } from "next-themes";
import { useRef, useState } from "react";
import { SITE } from "@/data/site";
import { getAvatarDragShadow } from "@/components/ui/theme-shadows";

const Header = () => {
  const [isDetached, setIsDetached] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { resolvedTheme } = useTheme();
  const selectionStylesRef = useRef<{
    bodyUserSelect: string;
    bodyWebkitUserSelect: string;
    rootUserSelect: string;
    rootWebkitUserSelect: string;
  } | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const dragShadow = getAvatarDragShadow(resolvedTheme);

  const lockTextSelection = () => {
    const body = document.body;
    const root = document.documentElement;

    if (!selectionStylesRef.current) {
      selectionStylesRef.current = {
        bodyUserSelect: body.style.userSelect,
        bodyWebkitUserSelect: body.style.getPropertyValue(
          "-webkit-user-select",
        ),
        rootUserSelect: root.style.userSelect,
        rootWebkitUserSelect: root.style.getPropertyValue(
          "-webkit-user-select",
        ),
      };
    }

    body.style.userSelect = "none";
    root.style.userSelect = "none";
    body.style.setProperty("-webkit-user-select", "none");
    root.style.setProperty("-webkit-user-select", "none");
    window.getSelection()?.removeAllRanges();
  };

  const unlockTextSelection = () => {
    const previous = selectionStylesRef.current;

    if (!previous) {
      return;
    }

    const body = document.body;
    const root = document.documentElement;

    body.style.userSelect = previous.bodyUserSelect;
    root.style.userSelect = previous.rootUserSelect;
    body.style.setProperty("-webkit-user-select", previous.bodyWebkitUserSelect);
    root.style.setProperty("-webkit-user-select", previous.rootWebkitUserSelect);
    selectionStylesRef.current = null;
  };

  const snapBack = async () => {
    const spring = {
      type: "spring" as const,
      stiffness: 420,
      damping: 18,
      mass: 0.7,
    };

    await Promise.all([animate(x, 0, spring), animate(y, 0, spring)]);
    setIsDetached(false);
  };

  return (
    <div
      className="relative z-20 mb-16 flex animate-slide-down-fade select-none items-center px-2 isolation-isolate"
      style={{ animationDelay: "90ms" }}
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-full border border-dashed border-black/10 bg-black/[0.02] transition-opacity duration-200 ease-out dark:border-white/15 dark:bg-white/[0.03] ${
            isDetached ? "opacity-100" : "opacity-0"
          }`}
        />

        <motion.div
          drag
          dragMomentum={false}
          dragElastic={0.12}
          style={{ x, y, boxShadow: isDragging ? dragShadow : undefined }}
          whileDrag={{
            scale: 1.04,
            zIndex: 80,
          }}
          onDragStart={() => {
            x.stop();
            y.stop();
            lockTextSelection();
            setIsDragging(true);
            setIsDetached(true);
          }}
          onDragEnd={() => {
            unlockTextSelection();
            setIsDragging(false);
            snapBack();
          }}
          onPointerDown={() => {
            const releaseSelection = () => {
              window.removeEventListener("pointerup", releaseSelection);
              window.removeEventListener("pointercancel", releaseSelection);
              unlockTextSelection();
            };

            lockTextSelection();
            window.addEventListener("pointerup", releaseSelection);
            window.addEventListener("pointercancel", releaseSelection);
          }}
          className="relative z-10 h-16 w-16 cursor-grab overflow-hidden rounded-full shadow-custom touch-none select-none will-change-transform active:cursor-grabbing "
        >
          <Image
            alt={`Photo of ${SITE.name}`}
            src={CajaunAvatar}
            className="h-full w-full scale-[1.1] object-cover pointer-events-none select-none"
            quality={100}
            sizes="256px"
            priority
            draggable={false}
          />
        </motion.div>
      </div>

      <div className="ml-4 select-none">
        <Link href="/">
          <h1 className="mb-0.5 flex items-center gap-1 font-medium">
            {SITE.name}
            <svg
              aria-label="Verified"
              role="img"
              viewBox="0 0 24 24"
              className="inline-block size-4 shrink-0 text-preview-text dark:text-preview-dark-text"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M12.00 1.00A4.62 4.62 0 0 1 14.58 3.22A3.84 3.84 0 0 1 17.95 2.75A4.62 4.62 0 0 1 18.92 6.01A3.84 3.84 0 0 1 22.01 7.43A4.62 4.62 0 0 1 21.06 10.70A3.84 3.84 0 0 1 22.89 13.57A4.62 4.62 0 0 1 20.32 15.80A3.84 3.84 0 0 1 20.31 19.20A4.62 4.62 0 0 1 16.95 19.70A3.84 3.84 0 0 1 15.10 22.55A4.62 4.62 0 0 1 12.00 21.15A3.84 3.84 0 0 1 8.90 22.55A4.62 4.62 0 0 1 7.05 19.70A3.84 3.84 0 0 1 3.69 19.20A4.62 4.62 0 0 1 3.68 15.80A3.84 3.84 0 0 1 1.11 13.57A4.62 4.62 0 0 1 2.94 10.70A3.84 3.84 0 0 1 1.99 7.43A4.62 4.62 0 0 1 5.08 6.01A3.84 3.84 0 0 1 6.05 2.75A4.62 4.62 0 0 1 9.42 3.22A3.84 3.84 0 0 1 12.00 1.00Z M10.55 16.05 L6.95 12.45 L8.6 10.8 L10.55 12.75 L15.4 7.9 L17.05 9.55 Z"
              />
            </svg>
          </h1>
        </Link>
        <p className="paragraph group inline-flex items-center justify-center overflow-hidden transition text-gray-200 font-medium dark:text-gray-100">
          <span>{SITE.title}</span>
        </p>
      </div>
    </div>
  );
};

export default Header;
