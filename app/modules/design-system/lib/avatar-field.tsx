import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";
import { TwoLines } from "./two-lines.tsx";

interface AvatarFieldParts {
  readonly label: string;
  readonly pick: string;
  readonly detail: string | null;
  readonly onPick: () => void;
}

export function AvatarField(parts: AvatarFieldParts): ReactNode {
  const handlePick = parts.onPick;
  return (
    <fieldset aria-label={parts.label} className="flex items-center gap-[10px]">
      <TwoLines detail={parts.detail} title={parts.label} wraps />
      <button className={`shrink-0 ${SECONDARY_BUTTON}`} data-avatar-picker="" onClick={handlePick} type="button">
        {parts.pick}
      </button>
    </fieldset>
  );
}
