import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";
import type { Shortcut } from "./shortcut.ts";
import { Tooltip } from "./tooltip.tsx";
import { useMemo } from "react";

interface ShortcutLinkParts {
  readonly href: string;
  readonly label: string;
  readonly shortcut: Shortcut;
}

export type { ShortcutLinkParts };

export function ShortcutLink(parts: ShortcutLinkParts): ReactNode {
  const { label, shortcut } = parts;
  const lines = useMemo(() => [`${label} (${shortcut.label})`], [label, shortcut]);
  return (
    <Tooltip lines={lines}>
      <a aria-keyshortcuts={shortcut.keys} className={`shrink-0 ${SECONDARY_BUTTON}`} href={parts.href}>
        {parts.label}
      </a>
    </Tooltip>
  );
}
