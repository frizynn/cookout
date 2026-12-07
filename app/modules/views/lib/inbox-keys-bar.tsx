import type { ReactNode } from "react";

const KEYS: readonly (readonly [string, string])[] = [
  ["J K", "move"],
  ["E", "done"],
  ["X", "close thread"],
  ["R", "reply"],
  ["U", "undo"],
];

const LABEL = "Inbox keys";

export function InboxKeysBar(): ReactNode {
  return (
    <ul
      aria-label={LABEL}
      className="flex h-10 items-center justify-center gap-5 border-t text-[12.5px] text-muted-foreground max-md:hidden"
    >
      {KEYS.map(([keys, does]) => (
        <li className="flex items-center gap-[6px]" key={does}>
          {keys.split(" ").map((key) => (
            <kbd className="rounded-[5px] border px-[5px] font-sans text-[11px] leading-[18px]" key={key}>
              {key}
            </kbd>
          ))}
          {does}
        </li>
      ))}
    </ul>
  );
}
