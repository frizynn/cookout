import { Button, Form, InputField, LinesArea, SecretField } from "../../design-system/controls.tsx";
import type { TriggerSettings, TriggerSnapshot } from "../../composer/index.ts";
import { Alert } from "../../design-system/content.tsx";
import type { IdentityName } from "../../sdk/index.ts";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { TriggerHeaderNames } from "./trigger-header-names.tsx";
import { savedUrl } from "../../composer/index.ts";
import { useSyncExternalStore } from "react";

const TEXT = {
  clear: "Clear",
  headers: "Extra headers (values write-only), one name: value per line. Saving replaces them all.",
  help: "Each mention of the agent POSTs { text } here, with the token as a bearer. https only.",
  off: "Off",
  offDetail: "No trigger URL: mentions don't wake it",
  on: "On",
  onDetail: "Mentions call its trigger URL",
  token: "Token (write-only: never shown again)",
  url: "Trigger URL",
} as const;

interface TriggerFormProps {
  readonly name: IdentityName;
  readonly settings: TriggerSettings;
}

function hasTrigger({ loaded }: TriggerSnapshot): boolean {
  return loaded.status === "loaded" && loaded.trigger !== null;
}

function statusOf(state: TriggerSnapshot): { readonly title: string; readonly detail: string } {
  if (hasTrigger(state)) {
    return { detail: TEXT.onDetail, title: TEXT.on };
  }
  return { detail: TEXT.offDetail, title: TEXT.off };
}

export function TriggerForm(props: TriggerFormProps): ReactNode {
  const { settings } = props;
  const state = useSyncExternalStore(settings.subscribe, settings.snapshot);
  const handleEditUrl = settings.editUrl;
  const handleEditToken = settings.editToken;
  const handleEditHeaders = settings.editHeaders;
  const handleSave = settings.save;
  const handleClear = settings.clear;
  const saving = state.save.status === "saving";
  const status = statusOf(state);
  return (
    <>
      <PanelRow detail={status.detail} title={status.title}>
        {hasTrigger(state) && (
          <Button disabled={saving} onClick={handleClear}>
            {TEXT.clear}
          </Button>
        )}
      </PanelRow>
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
    </>
  );
}
