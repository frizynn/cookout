import { ICON_BUTTON } from "./icon-button-style.ts";
import type { IconActionButtonParts } from "./parts.ts";
import type { ReactNode } from "react";
import { menuIcon } from "./menu-icons.ts";

export function IconActionButton(parts: IconActionButtonParts): ReactNode {
  const { onClick } = parts;
  return (
    <button
      aria-expanded={parts.expanded}
      aria-label={parts.label}
      className={`${ICON_BUTTON} aria-expanded:[&>svg]:rotate-180`}
      onClick={onClick}
      title={parts.label}
      type="button"
    >
      {menuIcon(parts.icon)}
    </button>
  );
}
