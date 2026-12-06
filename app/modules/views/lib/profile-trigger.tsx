import type { Identity, IdentityName } from "../../sdk/index.ts";
import type { Composer } from "../../composer/index.ts";
import { ProfileSection } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { TriggerForm } from "./trigger-form.tsx";
import { triggerEditableBy } from "./profile-rights.ts";

const TEXT = {
  info: "When someone @mentions this agent, the board POSTs the message to its trigger URL with the token as a bearer, so the agent wakes up and answers. Clear it and mentions stop waking it.",
  section: "Wakes on mention",
} as const;

interface ProfileTriggerProps {
  readonly composer: Composer;
  readonly identity: Identity;
  readonly me: IdentityName;
}

export function ProfileTrigger(props: ProfileTriggerProps): ReactNode {
  const { identity } = props;
  if (!triggerEditableBy({ identity, me: props.me })) {
    return null;
  }
  return (
    <ProfileSection info={TEXT.info} label={TEXT.section}>
      <TriggerForm name={identity.name} settings={props.composer.trigger(identity.name)} />
    </ProfileSection>
  );
}
