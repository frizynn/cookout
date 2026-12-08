import { ChoiceCards, SettingsCard } from "../../design-system/agent-page.tsx";
import type { HostedPermissions } from "../../agent-sessions/hosted-agents.ts";
import { HostedPermissionsSummary } from "./hosted-permissions-summary.tsx";
import type { ReactNode } from "react";

const TEXT = { level: "Cuánto hace solo" } as const;

const LEVELS = [
  { detail: "Lee y analiza. Nunca cambia nada.", icon: "eye", title: "Sólo lectura", value: "read" },
  { detail: "Te pide el sí en su chat antes de escribir.", icon: "chat", title: "Preguntar antes", value: "ask" },
  { detail: "Lee y escribe sin preguntar.", icon: "zap", title: "Actuar solo", value: "act" },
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
