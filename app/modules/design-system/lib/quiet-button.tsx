import type { ButtonParts } from "./parts.ts";
import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";

interface QuietButtonParts extends ButtonParts {
  readonly controls?: string;
}

export function QuietButton(parts: QuietButtonParts): ReactNode {
  const { onClick } = parts;
  return (
    <div className="flex flex-col items-center gap-2 pt-4 max-md:items-stretch max-md:pt-0">
      <button
        aria-controls={parts.controls}
        className={SECONDARY_BUTTON}
        disabled={parts.disabled}
        onClick={onClick}
        type="button"
      >
        {parts.children}
      </button>
    </div>
  );
}
