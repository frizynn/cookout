import { PanelGroup, PanelItem } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { TriggerResultLine } from "./trigger-result-line.tsx";
import type { TriggerSettings } from "../../composer/index.ts";
import { useSyncExternalStore } from "react";

const TEXT = { label: "Last call of its trigger URL" } as const;

interface ProfileLastCallProps {
  readonly settings: TriggerSettings;
}

export function ProfileLastCall(props: ProfileLastCallProps): ReactNode {
  const { settings } = props;
  const state = useSyncExternalStore(settings.subscribe, settings.snapshot);
  return (
    <PanelGroup label={TEXT.label}>
      <PanelItem>
        <TriggerResultLine loaded={state.loaded} />
      </PanelItem>
    </PanelGroup>
  );
}
