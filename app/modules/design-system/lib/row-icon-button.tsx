import { ICON_BUTTON } from "./icon-button-style.ts";
import type { IconActionButtonParts } from "./parts.ts";
import type { ReactNode } from "react";
import { menuIcon } from "./menu-icons.ts";

export function RowIconButton(parts: IconActionButtonParts): ReactNode {
  const { onClick } = parts;
  return (
    <span className="relative z-10 flex max-md:flex-none!">
      <button aria-label={parts.label} className={ICON_BUTTON} onClick={onClick} title={parts.label} type="button">
        {menuIcon(parts.icon)}
      </button>
    </span>
  );
}
