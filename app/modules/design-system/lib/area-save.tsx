import { PRIMARY_BUTTON } from "./button-look.ts";
import type { ReactNode } from "react";
import { useKeptFocus } from "./use-kept-focus.ts";

const SAVE = "Save";
const SAVING = "Saving…";

interface AreaSaveParts {
  readonly saving: boolean;
}

export function AreaSave(parts: AreaSaveParts): ReactNode {
  useKeptFocus(parts.saving);
  return (
    <button className={PRIMARY_BUTTON} disabled={parts.saving} type="submit">
      {parts.saving && SAVING}
      {!parts.saving && SAVE}
    </button>
  );
}
