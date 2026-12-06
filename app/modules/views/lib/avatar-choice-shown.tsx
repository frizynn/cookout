import { Alert } from "../../design-system/content.tsx";
import type { AvatarChoice } from "../../composer/index.ts";
import { AvatarChosen } from "./avatar-chosen.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

interface AvatarChoiceShownProps {
  readonly agent: boolean;
  readonly choice: AvatarChoice;
}

export function AvatarChoiceShown(props: AvatarChoiceShownProps): ReactNode {
  const { choice } = props;
  const state = useSyncExternalStore(choice.subscribe, choice.snapshot);
  return (
    <>
      {state.status !== "empty" && state.status !== "refused" && (
        <AvatarChosen agent={props.agent} choice={choice} preview={state.preview} saving={state.status === "saving"} />
      )}
      {state.status === "refused" && <Alert>{state.message}</Alert>}
      {state.status === "failed" && <Alert>{`Couldn't set the avatar (${state.code}): ${state.message}`}</Alert>}
    </>
  );
}
