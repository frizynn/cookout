import type { HostedPermissions } from "../../agent-sessions/hosted-agents.ts";
import type { ReactNode } from "react";
import { SwitchRow } from "../../design-system/agent-page.tsx";
import { TOOL } from "./hosted-permission-summary.ts";

const READS = { label: "Reads", tone: "plain" } as const;
const WRITES = { label: "Writes", tone: "warn" } as const;

function tagOf(writes: boolean): typeof READS | typeof WRITES {
  if (writes) {
    return WRITES;
  }
  return READS;
}

function iconOf(writes: boolean): "pencil" | "eye" {
  if (writes) {
    return "pencil";
  }
  return "eye";
}

interface HostedToolRowsProps {
  readonly permissions: HostedPermissions;
}

export function HostedToolRows(props: HostedToolRowsProps): ReactNode {
  const { permissions } = props;
  return permissions.toolChoices.map((tool) => (
    <SwitchRow
      detail=""
      icon={iconOf(tool.writes)}
      key={tool.name}
      name={`${TOOL}${tool.name}`}
      on={permissions.tools.includes(tool.name)}
      tag={tagOf(tool.writes)}
      title={tool.title}
    />
  ));
}
