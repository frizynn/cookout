import { ICON_BUTTON } from "./icon-button-style.ts";
import type { IconActionButtonParts } from "./parts.ts";
import type { MenuIcon } from "./menu-icons.ts";
import type { ReactNode } from "react";
import { menuIcon } from "./menu-icons.ts";
import { useFocusOnOpen } from "./focus-on-open.ts";
import { useKeptFocus } from "./use-kept-focus.ts";

function classOf(icon: MenuIcon): string {
  if (icon === "fold") {
    return `${ICON_BUTTON} aria-expanded:[&>svg]:rotate-180`;
  }
  return ICON_BUTTON;
}

export function IconActionButton(parts: IconActionButtonParts): ReactNode {
  const { onClick } = parts;
  const button = useFocusOnOpen<HTMLButtonElement>(parts.focused === true);
  useKeptFocus(parts.disabled === true);
  return (
    <button
      aria-expanded={parts.expanded}
      aria-label={parts.label}
      className={classOf(parts.icon)}
      data-icon-action=""
      disabled={parts.disabled}
      onClick={onClick}
      ref={button}
      title={parts.label}
      type="button"
    >
      {menuIcon(parts.icon)}
    </button>
  );
}
