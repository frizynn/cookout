import { CharacterPicker, FormDialog } from "../../design-system/controls.tsx";
import { useCallback, useContext, useSyncExternalStore } from "react";
import { AVATAR_TYPES } from "./avatar-accepted.ts";
import type { AvatarChoice } from "../../composer/index.ts";
import { AvatarDialogNote } from "./avatar-dialog-note.tsx";
import type { AvatarDialog as Dialog } from "./use-avatar-dialog.ts";
import { LandingContext } from "../../landing/index.ts";
import type { ReactNode } from "react";

const PENCIL = "[data-avatar-picker]";

const TEXT = {
  description: "Pick a character from the library, or upload an image. Saving replaces the current picture.",
  save: "Save avatar",
  saving: "Saving…",
  title: "Change avatar",
} as const;

interface AvatarDialogProps {
  readonly agent: boolean;
  readonly choice: AvatarChoice;
  readonly dialog: Dialog;
  readonly seed: string;
}

export function AvatarDialog(props: AvatarDialogProps): ReactNode {
  const { choice } = props;
  const { onClose } = props.dialog;
  const state = useSyncExternalStore(choice.subscribe, choice.snapshot);
  const { watch } = useContext(LandingContext);
  const handleCancel = useCallback(() => {
    watch(PENCIL);
    onClose();
  }, [onClose, watch]);
  const handleSave = choice.save;
  const handleImage = choice.choose;
  return (
    <FormDialog
      busy={state.status === "saving"}
      busyButton={TEXT.saving}
      button={TEXT.save}
      description={TEXT.description}
      disabled={state.status !== "chosen" && state.status !== "failed"}
      onCancel={handleCancel}
      onSubmit={handleSave}
      open={props.dialog.open}
      title={TEXT.title}
    >
      <CharacterPicker accept={AVATAR_TYPES} onImage={handleImage} seed={props.seed}>
        <AvatarDialogNote agent={props.agent} state={state} />
      </CharacterPicker>
    </FormDialog>
  );
}
