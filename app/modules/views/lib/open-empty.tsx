import { CheckMark } from "./check-mark.tsx";
import type { ReactNode } from "react";
import { hrefOf } from "../../paths/index.ts";

const TEXT = {
  body: "Mentions, replies in your threads and alerts land here.",
  done: "See Done",
  title: "Nothing open",
} as const;

const DONE_HREF = hrefOf({ name: "inbox-done" });

export function OpenEmpty(): ReactNode {
  return (
    <div className="flex flex-col items-center gap-[6px] pt-[100px] text-center">
      <span className="mb-[10px] flex size-12 items-center justify-center rounded-[12px] bg-online-tint text-online">
        <CheckMark />
      </span>
      <h2 className="text-[16px] font-semibold text-balance">{TEXT.title}</h2>
      <p className="max-w-[300px] text-[13.5px] text-muted-foreground text-pretty">{TEXT.body}</p>
      <a className="mt-[10px] rounded-sm text-[13.5px] font-medium text-link hover:underline" href={DONE_HREF}>
        {TEXT.done}
      </a>
    </div>
  );
}
