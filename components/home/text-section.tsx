import type { Paragraph } from "@/data/home";

type TextSectionProps = {
  paragraphs: readonly Paragraph[];
};

export default function TextSection({ paragraphs }: TextSectionProps) {
  return (
    <div>
      {paragraphs.map((paragraph, index) => (
        <p
          key={index}
          className="mb-2 text-gray-200 font-medium leading-6 tracking-[-0.1px] dark:text-gray-100"
        >
          {typeof paragraph === "string"
            ? paragraph
            : paragraph.map((part, partIndex) =>
                typeof part === "string" ? (
                  part
                ) : (
                  <a
                    key={partIndex}
                    href={part.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#2A2A2A] dark:hover:text-white"
                  >
                    {part.text}
                  </a>
                ),
              )}
        </p>
      ))}
    </div>
  );
}
