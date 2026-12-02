import { NavList } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { channels: "Channels", loading: "Loading folders…" } as const;

export function LayoutLoading(): ReactNode {
  return (
    <NavList label={TEXT.channels}>
      <li className="px-2 py-1.5 text-[13px] text-muted-foreground">
        <output>{TEXT.loading}</output>
      </li>
    </NavList>
  );
}
