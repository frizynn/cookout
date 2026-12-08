import { HOVER_FILL, PRESS } from "./hover-look.ts";
import { CheckIcon } from "./check-icon.tsx";
import type { ReactNode } from "react";
import { RemoveIcon } from "./remove-icon.tsx";

const TEXT = { cancel: "Cancel", save: "Save" } as const;

const ICON = `${PRESS} ${HOVER_FILL} inline-flex size-7 shrink-0 items-center justify-center rounded-[7px] text-muted-foreground focus-visible:text-foreground disabled:opacity-50 max-md:size-9 [&>svg]:h-3.5 [&>svg]:w-3.5`;

interface InlineEditActionsParts {
  readonly saving: boolean;
  readonly onCancel: () => void;
}

export function InlineEditActions(parts: InlineEditActionsParts): ReactNode {
  const handleCancel = parts.onCancel;
  return (
    <>
      <button aria-label={TEXT.save} className={ICON} disabled={parts.saving} title={TEXT.save} type="submit">
        <CheckIcon />
      </button>
      <button aria-label={TEXT.cancel} className={ICON} onClick={handleCancel} title={TEXT.cancel} type="button">
        <RemoveIcon />
      </button>
    </>
  );
}
