import type { Metadata } from "next";
import LaminarDocs from "@/components/laminar/docs/laminar.mdx";
import LaminarDocsShell from "@/components/laminar/docs-shell";
import { getLaminarBase } from "@/components/laminar/base";

const SUMMARY =
  "A morphing text component for React Native. It animates strings, numbers, slot reels and icons while the characters two values share hold their place.";

const VERSION = "2.0.0";

const LINK =
  "underline transition-colors duration-200 ease-out hover:text-black dark:hover:text-white";

export const metadata: Metadata = {
  title: "Laminar",
  description: SUMMARY,
  alternates: {
    canonical: "https://laminar.cajaun.com",
  },
  openGraph: {
    title: "Laminar",
    description: SUMMARY,
    url: "https://laminar.cajaun.com",
  },
};

export default async function LaminarPage() {
  const base = await getLaminarBase();

  return (
    <LaminarDocsShell
      title="Laminar"
      intro={
        <>
          <p>{SUMMARY}</p>
          <p className="mt-4">
            The source lives on{" "}
            <a
              href="https://github.com/cajaun/laminar"
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              GitHub
            </a>
            , and you can install it from{" "}
            <a
              href="https://www.npmjs.com/package/react-native-laminar"
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              npm
            </a>
            , where the latest release is{" "}
            <a
              href="https://www.npmjs.com/package/react-native-laminar?activeTab=versions"
              target="_blank"
              rel="noopener noreferrer"
              className={LINK}
            >
              v{VERSION}
            </a>
            .
          </p>
        </>
      }
      nav={{
        label: "Next",
        title: "Examples",
        href: `${base}/examples`,
        align: "right",
      }}
    >
      <LaminarDocs />
    </LaminarDocsShell>
  );
}
