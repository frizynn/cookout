import type { Identity, IdentityName } from "../../sdk/index.ts";
import { Button } from "../../design-system/controls.tsx";
import type { Composer } from "../../composer/index.ts";
import { PanelFooter } from "../../design-system/layout.tsx";
import type { ProfileSave } from "./use-profile-save.ts";
import type { ReactNode } from "react";
import { useProfileSave } from "./use-profile-save.ts";

const TEXT = {
  discard: "Discard",
  refused: "Couldn't save it: see the field above",
  save: "Save",
  saved: "No unsaved changes",
  saving: "Saving…",
  unsaved: "Unsaved changes",
} as const;

interface ProfileSaveBarProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
}

function noteOf(saving: ProfileSave): string {
  if (saving.refused) {
    return TEXT.refused;
  }
  if (saving.edited) {
    return TEXT.unsaved;
  }
  return TEXT.saved;
}

function saveOf(saving: ProfileSave): string {
  if (saving.saving) {
    return TEXT.saving;
  }
  return TEXT.save;
}

export function ProfileSaveBar(props: ProfileSaveBarProps): ReactNode {
  const saving = useProfileSave(props);
  const handleDiscard = saving.discard;
  const handleSave = saving.save;
  if (!saving.shown) {
    return null;
  }
  return (
    <PanelFooter>
      <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{noteOf(saving)}</span>
      {saving.edited && (
        <Button disabled={saving.saving} onClick={handleDiscard} tone="quiet">
          {TEXT.discard}
        </Button>
      )}
      <Button disabled={saving.saving || !saving.edited} onClick={handleSave} tone="solid">
        {saveOf(saving)}
      </Button>
    </PanelFooter>
  );
}
