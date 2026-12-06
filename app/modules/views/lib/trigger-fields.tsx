import { Form, InputField, LinesArea, SecretField } from "../../design-system/controls.tsx";
import type { TriggerSettings, TriggerSnapshot } from "../../composer/index.ts";
import { Alert } from "../../design-system/content.tsx";
import type { IdentityName } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { TriggerHeaderNames } from "./trigger-header-names.tsx";
import { savedUrl } from "../../composer/index.ts";

const TEXT = {
  headers: "Extra headers (values write-only), one name: value per line. Saving replaces them all.",
  help: "Each mention of the agent POSTs { text } here, with the token as a bearer. https only.",
  token: "Token (write-only: never shown again)",
  url: "Trigger URL",
} as const;

interface TriggerFieldsProps {
  readonly name: IdentityName;
  readonly settings: TriggerSettings;
  readonly state: TriggerSnapshot;
}

export function TriggerFields(props: TriggerFieldsProps): ReactNode {
  const { settings, state } = props;
  const handleEditUrl = settings.editUrl;
  const handleEditToken = settings.editToken;
  const handleEditHeaders = settings.editHeaders;
  const handleSave = settings.save;
  return (
    <Form field="token" flush label={`${TEXT.url} for @${props.name}`} onSubmit={handleSave}>
      <InputField
        error={null}
        help={TEXT.help}
        kind="text"
        label={TEXT.url}
        onEdit={handleEditUrl}
        required
        value={state.url ?? savedUrl(state.loaded)}
      />
      <SecretField label={TEXT.token} name="token" onEdit={handleEditToken} value={state.token} />
      <LinesArea label={TEXT.headers} name="headers" onEdit={handleEditHeaders} value={state.headers} />
      <TriggerHeaderNames loaded={state.loaded} />
      {state.save.status === "failed" && (
        <Alert>{`Couldn't save the trigger URL (${state.save.code}): ${state.save.message}`}</Alert>
      )}
    </Form>
  );
}
