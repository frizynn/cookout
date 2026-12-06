import type { Composer, TriggerSettings, TriggerSnapshot } from "../../composer/index.ts";
import type { Identity, IdentityName } from "../../sdk/index.ts";
import { useCallback, useSyncExternalStore } from "react";
import { editedTrigger } from "../../composer/index.ts";
import { triggerEditableBy } from "./profile-rights.ts";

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

function useProfileSave(of: ProfileSaveOf): ProfileSave {
  const { composer, identity, me } = of;
  const trigger = composer.trigger(identity.name);
  const triggered = triggerEditableBy({ identity, me });
  const watched = watchedOf(trigger, triggered, composer.identities.subscribe);
  const state = useSyncExternalStore(watched.subscribe, watched.snapshot);
  const edited = editedTrigger(state);
  const save = useCallback(() => {
    if (triggered && editedTrigger(trigger.snapshot())) {
      trigger.save();
    }
  }, [trigger, triggered]);
  const discard = useCallback(() => {
    trigger.discard();
  }, [trigger]);
  return {
    discard,
    edited,
    refused: edited && state.save.status === "failed",
    save,
    saving: edited && state.save.status === "saving",
    shown: triggered && edited,
  };
}

export { type ProfileSave, useProfileSave };
