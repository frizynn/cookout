import { FormSelect } from "../../design-system/layout.tsx";
import type { HostedSettings } from "../../agent-sessions/hosted-agents.ts";
import type { ReactNode } from "react";

const TEXT = { mode: "In a channel of this board, it answers" } as const;
const NO_CHOICES: readonly [] = [];
const NONE = 0;

interface HostedModeSelectProps {
  readonly settings: HostedSettings;
}

export function HostedModeSelect(props: HostedModeSelectProps): ReactNode {
  const { settings } = props;
  const modes = settings.modeChoices ?? NO_CHOICES;
  if (modes.length === NONE) {
    return null;
  }
  return <FormSelect choices={modes} label={TEXT.mode} name="mode" value={settings.mode ?? ""} />;
}
