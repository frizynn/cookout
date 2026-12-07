import type { InlineEditParts } from "./inline-edit-parts.ts";

const LOOKS = {
  note: "text-[13px] leading-relaxed",
  title: "text-[14px] leading-[1.4] font-semibold",
} as const;

const BOX =
  "field-sizing-content min-w-0 flex-1 resize-none rounded-[8px] border bg-surface px-[8px] py-[4px] text-foreground outline-none focus:border-muted-foreground";

function inlineLookOf({ look }: Pick<InlineEditParts, "look">): string {
  return `${BOX} ${LOOKS[look]}`;
}

export { inlineLookOf };
