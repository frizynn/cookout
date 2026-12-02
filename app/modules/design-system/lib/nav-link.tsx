import { ActionMenu } from "./action-menu.tsx";
import { NavAnchor } from "./nav-anchor.tsx";
import type { NavLinkParts } from "./parts.ts";
import { NavRow } from "./nav-row.tsx";
import type { ReactNode } from "react";

export function NavLink(parts: NavLinkParts): ReactNode {
  const menu = parts.menu ?? null;
  const drop = parts.drop ?? null;
  if (menu === null) {
    return (
      <NavRow drop={drop}>
        <NavAnchor link={parts} />
      </NavRow>
    );
  }
  return (
    <NavRow drop={drop}>
      <ActionMenu choices={menu.choices} label={menu.label}>
        <NavAnchor link={parts} />
      </ActionMenu>
    </NavRow>
  );
}
