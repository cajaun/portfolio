import InfoTip from "./info-tip";
import type { ReactNode } from "react";

type DocsTableProps = {
  head: string[];
  rows: string[][];
  code?: number[];
  notes?: (string | undefined)[];
};

function Chip({ children }: { children: ReactNode }) {
  return (
    <code className="inline-block whitespace-nowrap rounded-md bg-black/[0.04] px-1.5 font-mono text-[12px] leading-5 text-preview-text dark:bg-white/[0.06] dark:text-preview-dark-text">
      {children}
    </code>
  );
}

export default function DocsTable({ head, rows, code = [], notes = [] }: DocsTableProps) {
  return (
    <div className="docs-table my-4 overflow-x-auto rounded-xl bg-[lab(100_0_0)] shadow-custom dark:bg-preview-dark-stage">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead className="border-b border-preview-border bg-preview-surface-muted dark:border-preview-dark-border dark:bg-preview-dark-surface">
          <tr>
            {head.map((label) => (
              <th
                key={label}
                scope="col"
                className="whitespace-nowrap px-4 py-2.5 text-[12px] font-medium text-preview-text-muted dark:text-preview-dark-text-muted"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => {
                const isCode = code.includes(cellIndex);
                const note = cellIndex === 0 ? notes[rowIndex] : undefined;

                return (
                  <td
                    key={cellIndex}
                    className="border-t border-preview-border px-4 py-3 align-middle font-medium text-preview-text-muted first:text-preview-text dark:border-preview-dark-border dark:text-preview-dark-text-muted dark:first:text-preview-dark-text"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {isCode ? (
                        <Chip>{cell}</Chip>
                      ) : (
                        <span>{cell}</span>
                      )}
                      {note ? <InfoTip note={note} /> : null}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
