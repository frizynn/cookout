import type { AvatarEditing, InlineEditing, NameEditing } from "../../design-system/layout.tsx";
import type { PresenceShown, usePresences } from "./use-presence.ts";
import { StatusPill, WhoCard } from "../../design-system/layout.tsx";
import { shownIn, usePresenceDetail } from "./use-presence.ts";
import type { Identity } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { kindOf } from "./kind-of.ts";
import { tagsOf } from "./identity-tag-labels.ts";

const TEXT = { deactivated: "Deactivated", offline: "Offline" } as const;

interface ProfileWhoProps {
  readonly identity: Identity;
  readonly presences: ReturnType<typeof usePresences>;
  readonly avatarEdit: AvatarEditing | null;
  readonly nameEdit: NameEditing | null;
  readonly nameField: InlineEditing | null;
}

type Tone = "amber" | "gray" | "green";

function liveToneOf(presence: PresenceShown): Tone {
  if (presence.online) {
    return "green";
  }
  if (presence.unreachable || presence.warning) {
    return "amber";
  }
  return "gray";
}

function toneOf(identity: Identity, presence: PresenceShown | null): Tone {
  if (identity.deactivated === true || presence === null) {
    return "gray";
  }
  return liveToneOf(presence);
}

function stateOf(identity: Identity, detail: string | null): string {
  if (identity.deactivated === true) {
    return TEXT.deactivated;
  }
  return detail ?? TEXT.offline;
}

function handleOf(identity: Identity): string | null {
  if (typeof identity.displayName === "string") {
    return `@${identity.name}`;
  }
  return null;
}

export function ProfileWho(props: ProfileWhoProps): ReactNode {
  const { identity } = props;
  const presence = shownIn({ identity, presences: props.presences });
  const detail = usePresenceDetail(identity.name);
  return (
    <WhoCard
      agent={identity.kind === "agent"}
      avatarEdit={props.avatarEdit}
      detail={kindOf(identity)}
      handle={handleOf(identity)}
      name={identity.name}
      nameEdit={props.nameEdit}
      nameField={props.nameField}
      presence={presence}
      tags={tagsOf(identity)}
      title={identity.displayName ?? identity.name}
    >
      <StatusPill label={stateOf(identity, detail)} tone={toneOf(identity, presence)} />
    </WhoCard>
  );
}
