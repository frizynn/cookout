import { EditableNote, ProfileSection } from "../../design-system/content.tsx";
import type { Identity, IdentityName } from "../../sdk/index.ts";
import { descriptionEditableBy, descriptionOf } from "./profile-rights.ts";
import type { Composer } from "../../composer/index.ts";
import { DescriptionField } from "./description-field.tsx";
import { JoinedLine } from "./joined-line.tsx";
import type { ReactNode } from "react";
import { useInPlace } from "./use-in-place.ts";
import { useSyncExternalStore } from "react";

const TEXT = { edit: "Edit description", empty: "No description yet", section: "Details" } as const;

interface ProfileDetailsProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
}

function editOf(editable: boolean, onOpen: () => void): (() => void) | null {
  if (!editable) {
    return null;
  }
  return onOpen;
}

export function ProfileDetails(props: ProfileDetailsProps): ReactNode {
  const { identities } = props.composer;
  const { identity } = props;
  const listed = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const draft = props.composer.description(identity.name);
  const description = useInPlace(draft);
  const handleClose = description.onClose;
  const saved = descriptionOf(identity);
  const editable = descriptionEditableBy({ identity, listed, me: props.me });
  return (
    <ProfileSection label={TEXT.section}>
      {description.open && <DescriptionField draft={draft} onCancel={handleClose} saved={saved} />}
      {!description.open && (
        <EditableNote empty={TEXT.empty} label={TEXT.edit} onEdit={editOf(editable, description.onOpen)} text={saved} />
      )}
      <JoinedLine time={identity.createdAt} />
    </ProfileSection>
  );
}
