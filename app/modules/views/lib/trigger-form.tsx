import type { TriggerSettings, TriggerSnapshot } from "../../composer/index.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { IdentityName } from "../../sdk/index.ts";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { TriggerFields } from "./trigger-fields.tsx";
import { TriggerHeaderNames } from "./trigger-header-names.tsx";
import { savedUrl } from "../../composer/index.ts";
import { useTriggerOpen } from "./use-trigger-open.ts";

const TEXT = {
  clear: "Clear",
  edit: "Edit trigger URL",
  off: "Off",
  offDetail: "No trigger URL: mentions don't wake it",
  on: "On",
  set: "Set trigger URL",
} as const;

interface TriggerFormProps {
  readonly name: IdentityName;
  readonly settings: TriggerSettings;
}

interface Status {
  readonly title: string;
  readonly detail: string;
  readonly edit: string;
}

function hasTrigger({ loaded }: TriggerSnapshot): boolean {
  return loaded.status === "loaded" && loaded.trigger !== null;
}

function statusOf(state: TriggerSnapshot): Status {
  if (hasTrigger(state)) {
    return { detail: savedUrl(state.loaded), edit: TEXT.edit, title: TEXT.on };
  }
  return { detail: TEXT.offDetail, edit: TEXT.set, title: TEXT.off };
}

export function TriggerForm(props: TriggerFormProps): ReactNode {
  const { settings } = props;
  const { onToggle, shown, state } = useTriggerOpen(settings);
  const handleToggle = onToggle;
  const handleClear = settings.clear;
  const status = statusOf(state);
  return (
    <>
      <PanelRow detail={status.detail} title={status.title}>
        <IconActionButton expanded={shown} icon="edit-title" label={status.edit} onClick={handleToggle} />
        {hasTrigger(state) && <IconActionButton icon="delete" label={TEXT.clear} onClick={handleClear} />}
      </PanelRow>
      <TriggerHeaderNames loaded={state.loaded} />
      {shown && <TriggerFields name={props.name} settings={settings} state={state} />}
    </>
  );
}
