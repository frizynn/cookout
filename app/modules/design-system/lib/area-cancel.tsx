import type { ReactNode } from "react";
import { SECONDARY_BUTTON } from "./button-look.ts";

const CANCEL = "Cancel";

interface AreaCancelParts {
  readonly onCancel: (() => void) | undefined;
}

export function AreaCancel(parts: AreaCancelParts): ReactNode {
  const handleCancel = parts.onCancel;
  if (typeof handleCancel !== "function") {
    return null;
  }
  return (
    <button className={`ml-auto ${SECONDARY_BUTTON}`} onClick={handleCancel} type="button">
      {CANCEL}
    </button>
  );
}
