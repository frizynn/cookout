import type { ReactNode } from "react";
import { TwoLines } from "./two-lines.tsx";

interface ActionRowParts {
  readonly title: string;
  readonly detail: string | null;
  readonly tone?: "plain" | "alert";
  readonly children?: ReactNode;
}

function lookOf(tone: "plain" | "alert"): string {
  const shape = "group flex min-h-[40px] items-center gap-[10px] rounded-[10px] px-[8px] py-[7px] hover:bg-hover";
  if (tone === "alert") {
    return `${shape} [&_span]:text-destructive`;
  }
  return shape;
}

export function ActionRow(parts: ActionRowParts): ReactNode {
  return (
    <div className={lookOf(parts.tone ?? "plain")} data-look="row">
      <TwoLines detail={parts.detail} title={parts.title} wraps />
      <span className="flex shrink-0 items-center gap-[2px] opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 max-md:opacity-100">
        {parts.children}
      </span>
    </div>
  );
}
