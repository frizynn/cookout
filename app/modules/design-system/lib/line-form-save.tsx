import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";
import { useKeptFocus } from "./use-kept-focus.ts";

interface LineFormSaveParts {
  readonly saving: boolean;
  readonly submit: string;
  readonly below: boolean;
}

function classOf(below: boolean): string {
  if (below) {
    return `self-end ${SECONDARY_BUTTON}`;
  }
  return SECONDARY_BUTTON;
}

const SAVING = "Saving…";

export function LineFormSave(parts: LineFormSaveParts): ReactNode {
  useKeptFocus(parts.saving);
  return (
    <button className={classOf(parts.below)} disabled={parts.saving} type="submit">
      {parts.saving && SAVING}
      {!parts.saving && parts.submit}
    </button>
  );
}
