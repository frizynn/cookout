import { Alert } from "../../design-system/content.tsx";
import type { AvatarChoice } from "../../composer/index.ts";
import { AvatarPreview } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";

const TEXT = { preview: "New avatar" } as const;

type ChoiceState = ReturnType<AvatarChoice["snapshot"]>;

interface AvatarDialogNoteProps {
  readonly agent: boolean;
  readonly state: ChoiceState;
}

function previewOf(state: ChoiceState): string | null {
  if (!("preview" in state)) {
    return null;
  }
  return state.preview;
}

export function AvatarDialogNote(props: AvatarDialogNoteProps): ReactNode {
  const { state } = props;
  const preview = previewOf(state);
  return (
    <>
      {preview !== null && <AvatarPreview agent={props.agent} alt={TEXT.preview} src={preview} />}
      {state.status === "refused" && <Alert>{state.message}</Alert>}
      {state.status === "failed" && <Alert>{`Couldn't set the avatar (${state.code}): ${state.message}`}</Alert>}
    </>
  );
}
