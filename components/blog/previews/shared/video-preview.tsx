"use client";

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  ReactNode,
  memo,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import PreviewCard from "@/components/blog/previews/shared/preview-card";
import { cn } from "@/lib/utils";

const PhoneFrame = memo(function PhoneFrame() {
  return (
    <Image
      src="/frames/phone-frame.webp"
      alt="Phone"
      width={227}
      height={450}
      className="pointer-events-none relative z-10 select-none"
      loading="lazy"
      fetchPriority="low"
      sizes="227px"
      unoptimized
    />
  );
});

const LOAD_ROOT_MARGIN = "500px 0px";

const ICON_EXIT = { duration: 0.08, ease: [0.4, 0, 1, 1] } as const;
const ICON_ENTER = { duration: 0.12, ease: [0, 0, 0.2, 1] } as const;
const PLAYBACK_THRESHOLD = 0.25;

export interface VideoPreviewProps {
  src: string;
  poster?: string;
  header?: ReactNode;
  headerClassName?: string;
  footer?: ReactNode;
  footnote?: ReactNode;
  full?: boolean;
}

export function VideoPreview({
  src,
  poster,
  header,
  headerClassName,
  footer,
  footnote,
  full = true,
}: VideoPreviewProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasLoadedFrame, setHasLoadedFrame] = useState(false);
  const reduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadVideo(true);
        }
      },
      { rootMargin: LOAD_ROOT_MARGIN, threshold: 0.01 },
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVisible =
          entry.isIntersecting &&
          entry.intersectionRatio >= PLAYBACK_THRESHOLD;

        setIsInView((current) =>
          current === isVisible ? current : isVisible,
        );
      },
      { threshold: [0, PLAYBACK_THRESHOLD] },
    );

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setHasLoadedFrame(false);
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;

    if (!video || !shouldLoadVideo) {
      return;
    }

    if (
      isPlaying &&
      isInView &&
      video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA
    ) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [isInView, isPlaying, shouldLoadVideo]);

  const togglePlay = useCallback(() => {
    setShouldLoadVideo(true);
    setIsPlaying((current) => {
      if (current) {
        videoRef.current?.pause();
      }

      return !current;
    });
  }, []);

  const showVideo = hasLoadedFrame || !poster;

  return (
    <PreviewCard
      header={header}
      headerClassName={headerClassName}
      footer={footer}
      footnote={footnote}
      full={full}
      video
    >
      <div className="relative [contain:content]">
        <div className="flex items-center justify-center">
          <div ref={containerRef} className="relative inline-block">
            <PhoneFrame />

            <div className="absolute inset-[1.25%_3.3%] z-[1] overflow-hidden rounded-[7.5%]">
              <div className="group relative h-full w-full overflow-hidden bg-black">
                {poster ? (
                  <Image
                    src={poster}
                    alt=""
                    aria-hidden="true"
                    fill
                    loading="lazy"
                    sizes="227px"
                    unoptimized
                    className={cn(
                      "absolute inset-0 h-full w-full select-none transition-opacity duration-200",
                      showVideo ? "opacity-0" : "opacity-100",
                    )}
                  />
                ) : null}
                <video
                  ref={videoRef}
                  src={shouldLoadVideo ? src : undefined}
                  poster={poster}
                  loop
                  playsInline
                  muted
                  preload={shouldLoadVideo ? "auto" : "none"}
                  onLoadedData={() => {
                    setHasLoadedFrame(true);

                    if (isPlaying && isInView) {
                      videoRef.current?.play().catch(() => undefined);
                    }
                  }}
                  onError={() => setHasLoadedFrame(false)}
                  className={cn(
                    "relative z-10 h-full w-full transition-opacity duration-200",
                    showVideo ? "opacity-100" : "opacity-0",
                  )}
                />

                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className="absolute inset-0 z-20 flex h-full w-full items-center justify-center"
                >
                  <div
                    className={cn(
                      "flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white/90 transition-opacity duration-200",
                      "absolute left-1/2 top-1/2",
                      "focus-visible:opacity-100",
                      isPlaying
                        ? "opacity-0 group-hover:opacity-100"
                        : "opacity-100"
                    )}
                  >
                    <AnimatePresence initial={false} mode="wait">
                      <motion.span
                        key={isPlaying ? "pause" : "play"}
                        aria-hidden="true"
                        className="flex"
                        initial={{ opacity: 0, scale: 0.6 }}
                        animate={{
                          opacity: 1,
                          scale: 1,
                          transition: reduceMotion ? { duration: 0 } : ICON_ENTER,
                        }}
                        exit={{
                          opacity: 0,
                          scale: 0.5,
                          transition: reduceMotion ? { duration: 0 } : ICON_EXIT,
                        }}
                      >
                        {isPlaying ? (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M5.75 3C4.7835 3 4 3.7835 4 4.75V19.25C4 20.2165 4.7835 21 5.75 21H8.25C9.2165 21 10 20.2165 10 19.25V4.75C10 3.7835 9.2165 3 8.25 3H5.75Z"
                              fill="currentColor"
                            />
                            <path
                              d="M15.75 3C14.7835 3 14 3.7835 14 4.75V19.25C14 20.2165 14.7835 21 15.75 21H18.25C19.2165 21 20 20.2165 20 19.25V4.75C20 3.7835 19.2165 3 18.25 3H15.75Z"
                              fill="currentColor"
                            />
                          </svg>
                        ) : (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M7.65703 2.27884C6.49076 1.57201 5 2.41169 5 3.77543V20.2247C5 21.5884 6.49076 22.4281 7.65703 21.7213L21.2276 13.4966C22.3516 12.8155 22.3516 11.1846 21.2276 10.5035L7.65703 2.27884Z"
                              fill="currentColor"
                              strokeWidth="1"
                            />
                          </svg>
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PreviewCard>
  );
}
