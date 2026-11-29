import Footer from "@/components/ui/footer";
import Header from "@/components/ui/header";
import ArticleActions from "@/components/blog/article-actions";
import { GridOverviewPreview } from "@/components/blog/previews/layout-grid";
import { SpyOverviewPreview } from "@/components/blog/previews/in-view";
import { PortalLayerPreview } from "@/components/blog/previews/modals";
import { MorphingChartPreview } from "@/components/blog/previews/morphing-chart";
import { HeaderOverviewPreview } from "@/components/blog/previews/adaptive-header";
import { BookshelfComponentPreview } from "@/components/blog/previews/bookshelf";
import { NavigationMenuComponentPreview } from "@/components/blog/previews/navigation-menu";
import { SITE } from "@/data/site";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";

type PageProps = {
  params: Promise<{ slug: string }>;
};

type WorkExample = {
  slug: string;
  title: string;
  publishedAt: string;
  summary: string;
  Component: ComponentType;
};

const WORK_EXAMPLES: WorkExample[] = [
  {
    slug: "navigation-menu",
    title: "Navigation Menu",
    publishedAt: "November 29, 2026",
    summary:
      "A navigation menu where one panel follows the pointer from trigger to trigger and resizes to fit each menu.",
    Component: NavigationMenuComponentPreview,
  },
  {
    slug: "bookshelf",
    title: "3D Bookshelf",
    publishedAt: "November 15, 2026",
    summary:
      "A 3D bookcase where you can pick a book up, turn it and carry it to another shelf while the other books make room.",
    Component: BookshelfComponentPreview,
  },
  {
    slug: "adaptive-header",
    title: "Adaptive Header",
    publishedAt: "October 17, 2026",
    summary:
      "A responsive header that expands and contracts as the page moves.",
    Component: HeaderOverviewPreview,
  },
  {
    slug: "morphing-chart",
    title: "Morphing Chart",
    publishedAt: "September 20, 2026",
    summary:
      "An interactive line chart that morphs between ranges while keeping its cursor and future series connected.",
    Component: MorphingChartPreview,
  },
  {
    slug: "card-grid",
    title: "Card Grid",
    publishedAt: "May 29, 2026",
    summary:
      "A board of cards that moves between a regular grid, a bento grid and a masonry layout.",
    Component: GridOverviewPreview,
  },
  {
    slug: "table-of-contents",
    title: "Table of Contents",
    publishedAt: "April 17, 2026",
    summary:
      "A table of contents that highlights the section you are reading and slides its highlight as you scroll.",
    Component: SpyOverviewPreview,
  },
  {
    slug: "modal-portal-layer",
    title: "Modal Portal Layer",
    publishedAt: "April 15, 2026",
    summary:
      "A modal demo that shows the dialog moving out of a clipped container when it renders through a portal.",
    Component: PortalLayerPreview,
  },
];

function getWorkExample(slug: string) {
  return WORK_EXAMPLES.find((example) => example.slug === slug);
}

export function generateStaticParams() {
  return WORK_EXAMPLES.map((example) => ({ slug: example.slug }));
}

export async function generateMetadata(
  props: PageProps,
): Promise<Metadata | undefined> {
  const { slug } = await props.params;
  const example = getWorkExample(slug);

  if (!example) {
    return;
  }

  return {
    title: example.title,
    description: example.summary,
    openGraph: {
      title: example.title,
      description: example.summary,
      url: `${SITE.url}/work/${example.slug}`,
    },
    twitter: {
      card: "summary",
      title: example.title,
      description: example.summary,
    },
  };
}

export default async function WorkExamplePage(props: PageProps) {
  const { slug } = await props.params;
  const example = getWorkExample(slug);

  if (!example) {
    notFound();
  }

  const ExamplePreview = example.Component;
  const exampleIndex = WORK_EXAMPLES.findIndex((entry) => entry.slug === slug);
  const nextExample = WORK_EXAMPLES[exampleIndex + 1] ?? null;
  const previousExample = WORK_EXAMPLES[exampleIndex - 1] ?? null;
  const hasAdjacentExamples = Boolean(previousExample || nextExample);

  return (
    <>
      <section className="mx-auto mb-14 flex w-full max-w-screen-sm flex-1 flex-col px-4 pb-8 pt-20 dark:text-white">
        <Header />
        <div
          className="mb-16 animate-slide-down-fade px-2"
          style={{ animationDelay: "180ms" }}
        >
          <ArticleActions />
        </div>
        <div
          className="mb-16 animate-slide-down-fade px-2"
          style={{ animationDelay: "270ms" }}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-medium">{example.title}</h2>
          </div>

          <div className="mt-4">
            <p className="text-gray-200 font-medium leading-6 tracking-[-0.1px] dark:text-gray-100">
              {example.summary}
            </p>
          </div>
        </div>

        <div
          className="animate-slide-down-fade px-2"
          style={{ animationDelay: "360ms" }}
        >
          <ExamplePreview />
        </div>
      </section>
      {hasAdjacentExamples ? (
        <section className="mx-auto w-full max-w-screen-sm px-4">
          <div
            className="animate-slide-down-fade px-2 dark:border-preview-dark-border"
            style={{ animationDelay: "450ms" }}
          >
            <div className="relative flex min-h-[5.5rem] pb-4 md:min-h-0 md:flex-row md:justify-between md:gap-10">
              {previousExample ? (
                <div className="absolute bottom-4 left-0 w-full max-w-[10rem] min-w-0 md:static md:max-w-none md:flex-1 md:min-h-[3.5rem]">
                  <Link
                    href={`/work/${previousExample.slug}`}
                    className="group block w-full rounded-xl transition-opacity duration-300 hover:opacity-70"
                  >
                    <p className="text-sm font-medium text-gray-200 dark:text-gray-100">
                      Previous
                    </p>
                    <p className="text-sm font-medium text-black dark:text-white">
                      {previousExample.title}
                    </p>
                  </Link>
                </div>
              ) : null}

              {nextExample ? (
                <div className="absolute bottom-4 right-0 w-full max-w-[10rem] min-w-0 text-right md:static md:ml-auto md:max-w-none md:flex-1 md:min-h-[3.5rem]">
                  <Link
                    href={`/work/${nextExample.slug}`}
                    className="group block w-full rounded-xl transition-opacity duration-300 hover:opacity-70"
                  >
                    <p className="text-sm font-medium text-gray-200 dark:text-gray-100">
                      Next
                    </p>
                    <p className="text-sm font-medium text-black dark:text-white">
                      {nextExample.title}
                    </p>
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
      <Footer />
    </>
  );
}
