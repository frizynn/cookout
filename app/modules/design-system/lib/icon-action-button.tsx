import { ICON_BUTTON } from "./icon-button-style.ts";
import type { IconActionButtonParts } from "./parts.ts";
import type { MenuIcon } from "./menu-icons.ts";
import type { ReactNode } from "react";
import { menuIcon } from "./menu-icons.ts";

function classOf(icon: MenuIcon): string {
  if (icon === "fold") {
    return `${ICON_BUTTON} aria-expanded:[&>svg]:rotate-180`;
  }
  return ICON_BUTTON;
}

export function IconActionButton(parts: IconActionButtonParts): ReactNode {
  const { onClick } = parts;
  return (
    <button
      aria-expanded={parts.expanded}
      aria-label={parts.label}
      className={classOf(parts.icon)}
      onClick={onClick}
      title={parts.label}
      type="button"
    >
      {menuIcon(parts.icon)}
    </button>
  );
}
