import { ChoiceCards, SettingsCard } from "../../design-system/agent-page.tsx";
import type { HostedPermissions } from "../../agent-sessions/hosted-agents.ts";
import { HostedPermissionsSummary } from "./hosted-permissions-summary.tsx";
import type { ReactNode } from "react";

const TEXT = { level: "How much it does on its own" } as const;

const LEVELS = [
  { detail: "Reads and analyzes. Never changes anything.", icon: "eye", title: "Read only", value: "read" },
  { detail: "Asks for your yes in its chat before it writes.", icon: "chat", title: "Ask first", value: "ask" },
  { detail: "Reads and writes without asking.", icon: "zap", title: "Act alone", value: "act" },
] as const;

interface HostedLevelCardsProps {
  readonly permissions: HostedPermissions;
}

export function HostedLevelCards(props: HostedLevelCardsProps): ReactNode {
  const { permissions } = props;
  return (
    <SettingsCard title={TEXT.level}>
      <ChoiceCards choices={LEVELS} label={TEXT.level} name="level" value={permissions.level}>
        <HostedPermissionsSummary tools={permissions.toolChoices} />
      </ChoiceCards>
    </SettingsCard>
  );
}
