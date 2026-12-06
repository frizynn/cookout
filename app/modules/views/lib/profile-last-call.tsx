import { ProfileSection } from "../../design-system/content.tsx";
import type { ReactNode } from "react";
import { TriggerResultLine } from "./trigger-result-line.tsx";
import type { TriggerSettings } from "../../composer/index.ts";
import { useSyncExternalStore } from "react";

const TEXT = {
  info: "What happened the last time a mention woke this agent: when the board called its trigger URL and what came back.",
  label: "Last call of its trigger URL",
} as const;

interface ProfileLastCallProps {
  readonly settings: TriggerSettings;
}

export function ProfileLastCall(props: ProfileLastCallProps): ReactNode {
  const { settings } = props;
  const state = useSyncExternalStore(settings.subscribe, settings.snapshot);
  return (
    <ProfileSection info={TEXT.info} label={TEXT.label}>
      <TriggerResultLine loaded={state.loaded} />
    </ProfileSection>
  );
}
