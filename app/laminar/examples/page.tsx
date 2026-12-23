import type { Metadata } from "next";
import LaminarExamples from "@/components/laminar/docs/examples.mdx";
import LaminarDocsShell from "@/components/laminar/docs-shell";
import { getLaminarBase } from "@/components/laminar/base";

const SUMMARY =
  "Five setups from the example app in the repo. Copy one as a starting point and change the motion and styles to fit your screen.";

export const metadata: Metadata = {
  title: "Laminar Examples",
  description: SUMMARY,
  alternates: {
    canonical: "https://laminar.cajaun.com/examples",
  },
  openGraph: {
    title: "Laminar Examples",
    description: SUMMARY,
    url: "https://laminar.cajaun.com/examples",
  },
};

export default async function LaminarExamplesPage() {
  const base = await getLaminarBase();

  return (
    <LaminarDocsShell
      title="Examples"
      intro={<p>{SUMMARY}</p>}
      nav={{
        label: "Previous",
        title: "Documentation",
        href: base || "/",
        align: "left",
      }}
    >
      <LaminarExamples />
    </LaminarDocsShell>
  );
}
