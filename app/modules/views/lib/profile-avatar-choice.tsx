import type { AvatarChoice } from "../../composer/index.ts";
import { AvatarChoiceShown } from "./avatar-choice-shown.tsx";
import { AvatarGroup } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";

const TEXT = { avatar: "Avatar" } as const;

interface ProfileAvatarChoiceProps {
  readonly agent: boolean;
  readonly choice: AvatarChoice;
}

export function ProfileAvatarChoice(props: ProfileAvatarChoiceProps): ReactNode {
  return (
    <AvatarGroup label={TEXT.avatar}>
      <AvatarChoiceShown agent={props.agent} choice={props.choice} />
    </AvatarGroup>
  );
}
