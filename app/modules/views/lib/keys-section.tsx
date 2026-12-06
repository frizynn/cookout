import type { ComponentProps, ReactNode } from "react";
import type { Identities } from "../../composer/index.ts";
import type { IdentityName } from "../../sdk/index.ts";
import { KeyConfirm } from "./key-confirm.tsx";
import { KeyList } from "./key-list.tsx";
import { KeyShown } from "./key-shown.tsx";
import { MakeKeyForm } from "./make-key-form.tsx";
import { ProfileSection } from "../../design-system/content.tsx";
import { useNewKey } from "./use-new-key.ts";

const TEXT = {
  info: "An agent key lets a program, such as a CI job or a service, act as this agent: set its secret as the program's COOKOUT_TOKEN. Revoke a key to stop it at once.",
  newKey: "New key",
  section: "Keys",
} as const;

interface Acting {
  readonly makes: boolean;
  readonly expanded: boolean;
  readonly onClick: () => void;
}

function actionOf({
  expanded,
  makes,
  onClick,
}: Acting): NonNullable<ComponentProps<typeof ProfileSection>["action"]> | null {
  if (!makes) {
    return null;
  }
  return { expanded, label: TEXT.newKey, onClick };
}

interface KeysSectionProps {
  readonly identities: Identities;
  readonly name: IdentityName;
  readonly makes: boolean;
}

export function KeysSection(props: KeysSectionProps): ReactNode {
  const keys = props.identities.keys(props.name);
  const newKey = useNewKey(keys);
  const handleToggle = newKey.onToggle;
  const handleCancel = newKey.onCancel;
  return (
    <ProfileSection
      action={actionOf({ expanded: newKey.shown, makes: props.makes, onClick: handleToggle })}
      info={TEXT.info}
      label={TEXT.section}
    >
      <KeyList keys={keys} />
      <KeyShown keys={keys} />
      {props.makes && newKey.shown && <MakeKeyForm keys={keys} name={props.name} onCancel={handleCancel} />}
      <KeyConfirm keys={keys} />
    </ProfileSection>
  );
}
