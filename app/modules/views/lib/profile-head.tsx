import type { Identity, IdentityName } from "../../sdk/index.ts";
import { avatarEditOf, nameEditOf } from "./profile-edits.ts";
import type { Composer } from "../../composer/index.ts";
import { DisplayNameField } from "./display-name-field.tsx";
import { ProfileAvatarChoice } from "./profile-avatar-choice.tsx";
import { ProfileWho } from "./profile-who.tsx";
import type { ReactNode } from "react";
import { namesEditableBy } from "./profile-rights.ts";
import { useInPlace } from "./use-in-place.ts";
import type { usePresences } from "./use-presence.ts";

const TEXT = { displayName: "Display name" } as const;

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
  const name = useInPlace(draft);
  const handleClose = name.onClose;
  return (
    <>
      <ProfileWho
        avatarEdit={avatarEditOf({ choice, editable })}
        identity={identity}
        nameEdit={nameEditOf({ editable, name })}
        presences={props.presences}
      />
      {name.open && (
        <DisplayNameField
          draft={draft}
          field={TEXT.displayName}
          focused
          label={TEXT.displayName}
          onCancel={handleClose}
          saved={identity.displayName ?? null}
        />
      )}
      {editable && <ProfileAvatarChoice agent={identity.kind === "agent"} choice={choice} />}
    </>
  );
}
