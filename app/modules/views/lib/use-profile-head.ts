import type { AvatarChoice, DisplayNameDraft } from "../../composer/index.ts";
import type { AvatarDialog } from "./use-avatar-dialog.ts";
import type { InPlace } from "./use-in-place.ts";
import { useAvatarDialog } from "./use-avatar-dialog.ts";
import { useInPlace } from "./use-in-place.ts";

interface ProfileHeadEdits {
  readonly dialog: AvatarDialog;
  readonly name: InPlace;
}

interface ProfileHeadOf {
  readonly choice: AvatarChoice;
  readonly draft: DisplayNameDraft;
}

function useProfileHead({ choice, draft }: ProfileHeadOf): ProfileHeadEdits {
  const name = useInPlace(draft);
  const dialog = useAvatarDialog(choice);
  return { dialog, name };
}

export { useProfileHead };
