import { MarkdownText } from "./markdown-text.tsx";
import type { ReactNode } from "react";
import { useLiveValues } from "../../design-system/live-values.ts";
import { useMemo } from "react";

const TEXT = { empty: "Nada para mostrar todavía." } as const;
const NO_MENTIONS: readonly [] = [];

export function HostedFilePreview(): ReactNode {
  const values = useLiveValues();
  const text = values["text"] ?? "";
  const message = useMemo(() => ({ mentions: NO_MENTIONS, text }), [text]);
  if (text === "") {
    return <p className="rounded-[10px] border px-[12px] py-[10px] text-[13px] text-faint">{TEXT.empty}</p>;
  }
  return (
    <div className="min-h-[260px] rounded-[10px] border bg-surface px-[14px] py-[10px] text-[14px] leading-[1.6]">
      <MarkdownText me="" message={message} />
    </div>
  );
}
