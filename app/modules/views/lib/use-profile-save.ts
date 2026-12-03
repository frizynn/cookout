import type { Composer, DisplayNameDraft, TriggerSettings, TriggerSnapshot } from "../../composer/index.ts";
import type { Identity, IdentityName } from "../../sdk/index.ts";
import { descriptionEditableBy, descriptionOf, namesEditableBy, triggerEditableBy } from "./profile-rights.ts";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { editedTrigger } from "../../composer/index.ts";

interface ProfileSave {
  readonly shown: boolean;
  readonly edited: boolean;
  readonly saving: boolean;
  readonly refused: boolean;
  readonly save: () => void;
  readonly discard: () => void;
}

interface ProfileSaveOf {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
}

interface Draft {
  readonly store: DisplayNameDraft;
  readonly editable: boolean;
  readonly saved: string | null;
}

interface Step {
  readonly edited: boolean;
  readonly saving: boolean;
  readonly refused: boolean;
}

interface Drafts {
  readonly name: Draft;
  readonly description: Draft;
}

function draftsOf({ composer, identity, me }: ProfileSaveOf, listed: readonly Identity[]): Drafts {
  return {
    description: {
      editable: descriptionEditableBy({ identity, listed, me }),
      saved: descriptionOf(identity),
      store: composer.description(identity.name),
    },
    name: {
      editable: namesEditableBy({ identity, me }),
      saved: identity.displayName ?? null,
      store: composer.displayName(identity.name),
    },
  };
}

function changedText(draft: Draft, text: string | null): boolean {
  return draft.editable && text !== null && text.trim() !== (draft.saved ?? "");
}

function useDraft(draft: Draft): Step {
  const { store } = draft;
  const state = useSyncExternalStore(store.subscribe, store.snapshot);
  return {
    edited: changedText(draft, state.text),
    refused: state.save.status === "failed",
    saving: state.save.status === "saving",
  };
}

type Watched = Pick<TriggerSettings, "snapshot" | "subscribe">;

const UNSEEN: TriggerSnapshot = {
  headers: "",
  loaded: { status: "loaded", trigger: null },
  save: { status: "idle" },
  token: "",
  url: null,
};

function unseen(): TriggerSnapshot {
  return UNSEEN;
}

function watchedOf(trigger: TriggerSettings, editable: boolean, quiet: Watched["subscribe"]): Watched {
  if (editable) {
    return trigger;
  }
  return { snapshot: unseen, subscribe: quiet };
}

function useTrigger(trigger: TriggerSettings, editable: boolean, quiet: Watched["subscribe"]): Step {
  const watched = watchedOf(trigger, editable, quiet);
  const state = useSyncExternalStore(watched.subscribe, watched.snapshot);
  const edited = editedTrigger(state);
  return {
    edited,
    refused: edited && state.save.status === "failed",
    saving: edited && state.save.status === "saving",
  };
}

function saveText(draft: Draft): void {
  const { text } = draft.store.snapshot();
  if (changedText(draft, text) && text !== null) {
    draft.store.save(text);
  }
}

function useProfileSave(of: ProfileSaveOf): ProfileSave {
  const { composer, identity, me } = of;
  const listed = useSyncExternalStore(composer.identities.subscribe, composer.identities.snapshot);
  const drafts = useMemo(() => draftsOf({ composer, identity, me }, listed), [composer, identity, listed, me]);
  const trigger = composer.trigger(identity.name);
  const triggered = triggerEditableBy({ identity, me });
  const steps = [
    useDraft(drafts.name),
    useDraft(drafts.description),
    useTrigger(trigger, triggered, composer.identities.subscribe),
  ];
  const save = useCallback(() => {
    saveText(drafts.name);
    saveText(drafts.description);
    if (triggered && editedTrigger(trigger.snapshot())) {
      trigger.save();
    }
  }, [drafts, trigger, triggered]);
  const discard = useCallback(() => {
    drafts.name.store.discard();
    drafts.description.store.discard();
    trigger.discard();
  }, [drafts, trigger]);
  return {
    discard,
    edited: steps.some((step) => step.edited),
    refused: steps.some((step) => step.refused),
    save,
    saving: steps.some((step) => step.saving),
    shown: drafts.name.editable || drafts.description.editable || triggered,
  };
}

export { type ProfileSave, useProfileSave };
