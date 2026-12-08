import { LiveForm, SelectRow, SettingsCard } from "../../design-system/agent-page.tsx";
import { HostedLevelCards } from "./hosted-level-cards.tsx";
import type { HostedPermissions } from "../../agent-sessions/hosted-agents.ts";
import { HostedToolRows } from "./hosted-tool-rows.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { TOOL } from "./hosted-permission-summary.ts";
import { useCallback } from "react";

const TEXT = {
  computer: "Computadora",
  computerInfo: "Ninguna, una propia o una compartida. Cada una corre aislada del resto.",
  label: "Permisos",
  place: "Dónde corre",
  save: "Guardar",
  tools: "Herramientas",
} as const;

function toolsOf(values: Readonly<Record<string, string>>): string {
  return Object.keys(values)
    .filter((name) => name.startsWith(TOOL) && values[name] === "yes")
    .map((name) => name.slice(TOOL.length))
    .join(",");
}

function fieldsOf(values: Readonly<Record<string, string>>): Readonly<Record<string, string>> {
  return { computer: values["computer"] ?? "", level: values["level"] ?? "", tools: toolsOf(values) };
}

interface HostedPermissionsFormProps {
  readonly view: HostedView;
  readonly permissions: HostedPermissions;
}

export function HostedPermissionsForm(props: HostedPermissionsFormProps): ReactNode {
  const { permissions, view } = props;
  const { store } = view;
  const handleSubmit = useCallback(
    (values: Readonly<Record<string, string>>) => {
      store.change({ action: "permissions", fields: fieldsOf(values) });
    },
    [store],
  );
  return (
    <LiveForm busy={view.state.busy} label={TEXT.label} onSubmit={handleSubmit} submit={TEXT.save}>
      <HostedLevelCards permissions={permissions} />
      <SettingsCard count={permissions.toolChoices.length} title={TEXT.tools}>
        <HostedToolRows permissions={permissions} />
      </SettingsCard>
      <SettingsCard title={TEXT.place}>
        <SelectRow
          choices={permissions.computerChoices}
          icon="computer"
          info={TEXT.computerInfo}
          label={TEXT.computer}
          name="computer"
          value={permissions.computer}
        />
      </SettingsCard>
    </LiveForm>
  );
}
