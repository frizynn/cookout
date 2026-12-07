import type { AvatarChoice } from "../../composer/index.ts";
import { AvatarDialog } from "./avatar-dialog.tsx";
import { AvatarField } from "../../design-system/controls.tsx";
import type { IdentityName } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { useAvatarDialog } from "./use-avatar-dialog.ts";

const TEXT = {
  avatar: "Avatar",
  detail: "Pick a character from the library, or upload an image",
  pick: "Set avatar",
} as const;

interface AvatarChoiceFieldProps {
  readonly agent: boolean;
  readonly choice: AvatarChoice;
  readonly name: IdentityName;
}

export function AvatarChoiceField(props: AvatarChoiceFieldProps): ReactNode {
  const { choice } = props;
  const dialog = useAvatarDialog(choice);
  const handlePick = dialog.onOpen;
  return (
    <>
      <AvatarField detail={TEXT.detail} label={TEXT.avatar} onPick={handlePick} pick={TEXT.pick} />
      <AvatarDialog agent={props.agent} choice={choice} dialog={dialog} seed={props.name} />
    </>
  );
}
