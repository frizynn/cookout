import { FormSegments, FormSelect, FormToggle, OpenForm } from "../../design-system/layout.tsx";
import type { HostedPermissions } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  computer: "Computer: none, its own, or one it shares, each isolated",
  label: "Permissions",
  level: "How much it does alone",
  levelHint:
    "Read only never writes, even with a tool that does. Ask first waits for your yes in its Chat. Alone acts.",
  reads: "It only reads.",
  save: "Save permissions",
  writes: "It writes: with Ask, it asks you first.",
} as const;

const LEVELS = [
  { label: "Read only", value: "read" },
  { label: "Ask first", value: "ask" },
  { label: "Alone", value: "act" },
] as const;

const TOOL = "tool:";

function hintOf(writes: boolean): string {
  if (writes) {
    return TEXT.writes;
  }
  return TEXT.reads;
}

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
    <OpenForm busy={view.state.busy} label={TEXT.label} onSubmit={handleSubmit} submit={TEXT.save}>
      <FormSegments choices={LEVELS} hint={TEXT.levelHint} label={TEXT.level} name="level" value={permissions.level} />
      {permissions.toolChoices.map((tool) => (
        <FormToggle
          hint={hintOf(tool.writes)}
          key={tool.name}
          label={tool.title}
          name={`${TOOL}${tool.name}`}
          on={permissions.tools.includes(tool.name)}
        />
      ))}
      <FormSelect
        choices={permissions.computerChoices}
        label={TEXT.computer}
        name="computer"
        value={permissions.computer}
      />
    </OpenForm>
  );
}
