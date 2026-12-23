import Link from "next/link";
import type { ReactNode } from "react";
import ArticleContent from "@/components/blog/article-content";
import Footer from "@/components/ui/footer";
import Header from "@/components/ui/header";
import { SITE } from "@/data/site";

type DocsNav = {
  label: string;
  title: string;
  href: string;
  align: "left" | "right";
};

type LaminarDocsShellProps = {
  title: string;
  intro: ReactNode;
  nav: DocsNav;
  children: ReactNode;
};

export default function LaminarDocsShell({
  title,
  intro,
  nav,
  children,
}: LaminarDocsShellProps) {
  return (
    <>
      <section className="mx-auto mb-14 flex w-full max-w-screen-sm flex-1 flex-col px-4 pb-8 pt-20 dark:text-white">
        <Header back backHref={SITE.url} homeHref={SITE.url} />

        <div
          className="mb-16 animate-slide-down-fade px-2"
          style={{ animationDelay: "270ms" }}
        >
          <h2 className="font-medium">{title}</h2>
          <div className="mt-4 font-medium leading-6 tracking-[-0.1px] text-gray-200 dark:text-gray-100">
            {intro}
          </div>
        </div>

        <ArticleContent>{children}</ArticleContent>
      </section>

      <section className="mx-auto w-full max-w-screen-sm px-4">
        <div
          className="animate-slide-down-fade px-2"
          style={{
            animationDelay: "calc(360ms + var(--article-count, 0) * 90ms)",
          }}
        >
          <div
            className={`flex border-t border-preview-border pb-4 pt-4 dark:border-preview-dark-border ${
              nav.align === "right" ? "justify-end text-right" : "justify-start"
            }`}
          >
            <Link
              href={nav.href}
              className="block rounded-xl transition-opacity duration-300 hover:opacity-70"
            >
              <p className="text-sm font-medium text-gray-200 dark:text-gray-100">
                {nav.label}
              </p>
              <p className="text-sm font-medium text-black dark:text-white">
                {nav.title}
              </p>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
