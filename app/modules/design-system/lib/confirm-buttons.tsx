import { DANGER_BUTTON, PRIMARY_BUTTON, QUIET_BUTTON } from "./button-look.ts";
import { Cancel } from "@radix-ui/react-alert-dialog";
import type { ConfirmButtonsParts } from "./confirm-parts.ts";
import type { ReactNode } from "react";

const TEXT = { cancel: "Cancel", pending: "Working…" } as const;

function toneOf(destructive: boolean): "default" | "destructive" {
  if (destructive) {
    return "destructive";
  }
  return "default";
}

function colourOf(destructive: boolean): string {
  if (destructive) {
    return DANGER_BUTTON;
  }
  return PRIMARY_BUTTON;
}

export function ConfirmButtons(parts: ConfirmButtonsParts): ReactNode {
  const handleConfirm = parts.onConfirm;
  return (
    <div className="flex items-center justify-end gap-2">
      <Cancel asChild>
        <button className={QUIET_BUTTON} disabled={parts.pending} type="button">
          {TEXT.cancel}
        </button>
      </Cancel>
      <button
        aria-busy={parts.pending}
        className={colourOf(parts.destructive)}
        data-tone={toneOf(parts.destructive)}
        disabled={parts.pending}
        onClick={handleConfirm}
        type="button"
      >
        {parts.pending && TEXT.pending}
        {!parts.pending && parts.confirm}
      </button>
    </div>
  );
}
