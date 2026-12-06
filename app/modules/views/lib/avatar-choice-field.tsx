import { AVATAR_TYPES } from "./avatar-accepted.ts";
import type { AvatarChoice } from "../../composer/index.ts";
import { AvatarChoiceShown } from "./avatar-choice-shown.tsx";
import { AvatarField } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";

const TEXT = { avatar: "Avatar", pick: "Set avatar" } as const;

interface AvatarChoiceFieldProps {
  readonly agent: boolean;
  readonly choice: AvatarChoice;
}

export function AvatarChoiceField(props: AvatarChoiceFieldProps): ReactNode {
  const { choice } = props;
  const handleFile = choice.choose;
  return (
    <AvatarField accept={AVATAR_TYPES} label={TEXT.avatar} onFile={handleFile} pick={TEXT.pick}>
      <AvatarChoiceShown agent={props.agent} choice={choice} />
    </AvatarField>
  );
}
