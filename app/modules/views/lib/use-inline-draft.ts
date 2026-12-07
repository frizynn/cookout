import { useContext, useSyncExternalStore } from "react";
import type { DisplayNameDraft } from "../../composer/index.ts";
import type { InPlace } from "./use-in-place.ts";
import type { InlineEditing } from "../../design-system/layout.tsx";
import { LandingContext } from "../../landing/index.ts";

type DraftState = ReturnType<DisplayNameDraft["snapshot"]>;

interface InlineDraft {
  readonly draft: DisplayNameDraft;
  readonly place: InPlace;
  readonly saved: string | null;
  readonly label: string;
  readonly pencil: string;
  readonly what: string;
}

function errorOf({ state, what }: { readonly state: DraftState; readonly what: string }): string | null {
  const { save } = state;
  if (save.status !== "failed") {
    return null;
  }
  return `Couldn't save the ${what} (${save.code}): ${save.message}`;
}

function pencilOf(name: string): HTMLButtonElement | null {
  for (const button of globalThis.document.querySelectorAll("button")) {
    if (button.getAttribute("aria-label") === name || button.textContent === name) {
      return button;
    }
  }
  return null;
}

export function useInlineDraft(drafting: InlineDraft): InlineEditing | null {
  const { draft, place } = drafting;
  const state = useSyncExternalStore(draft.subscribe, draft.snapshot);
  const { watch } = useContext(LandingContext);
  function back(): unknown {
    return pencilOf(drafting.pencil);
  }
  if (!place.open) {
    return null;
  }
  const value = state.text ?? drafting.saved ?? "";
  return {
    error: errorOf({ state, what: drafting.what }),
    label: drafting.label,
    onCancel: () => {
      watch(back);
      place.onClose();
    },
    onEdit: draft.edit,
    onSubmit: () => {
      watch(back);
      draft.save(value);
    },
    saving: state.save.status === "saving",
    value,
  };
}
