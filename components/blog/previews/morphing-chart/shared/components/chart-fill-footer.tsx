import { PreviewCheckbox } from "@/components/blog/previews/shared/preview-checkbox";
import { FooterRow } from "../primitives";

export type FillMode = "on" | "off";

export function ChartFillFooter({
  selected,
  onSelect,
}: {
  selected: FillMode;
  onSelect: (mode: FillMode) => void;
}) {
  return (
    <FooterRow>
      <PreviewCheckbox
        label="Show the fill"
        checked={selected === "on"}
        onChange={(checked) => onSelect(checked ? "on" : "off")}
      />
    </FooterRow>
  );
}
