import type { Identity, IdentityName } from "../../sdk/index.ts";
import { avatarEditOf, nameEditOf } from "./profile-edits.ts";
import { AvatarDialog } from "./avatar-dialog.tsx";
import type { Composer } from "../../composer/index.ts";
import { ProfileWho } from "./profile-who.tsx";
import type { ReactNode } from "react";
import { namesEditableBy } from "./profile-rights.ts";
import { useInlineDraft } from "./use-inline-draft.ts";
import type { usePresences } from "./use-presence.ts";
import { useProfileHead } from "./use-profile-head.ts";

const TEXT = { displayName: "Display name", editName: "Edit display name" } as const;

interface ProfileHeadProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
  readonly presences: ReturnType<typeof usePresences>;
}

export function ProfileHead(props: ProfileHeadProps): ReactNode {
  const { composer, identity } = props;
  const editable = namesEditableBy({ identity, me: props.me });
  const draft = composer.displayName(identity.name);
  const choice = composer.avatar(identity.name);
  const { dialog, name } = useProfileHead({ choice, draft });
  const nameField = useInlineDraft({
    draft,
    label: TEXT.displayName,
    pencil: TEXT.editName,
    place: name,
    saved: identity.displayName ?? null,
    what: "display name",
  });
  return (
    <>
      <ProfileWho
        avatarEdit={avatarEditOf({ editable, onOpen: dialog.onOpen })}
        identity={identity}
        nameEdit={nameEditOf({ editable, name })}
        nameField={nameField}
        presences={props.presences}
      />
      {editable && (
        <AvatarDialog agent={identity.kind === "agent"} choice={choice} dialog={dialog} seed={identity.name} />
      )}
    </>
  );
}
