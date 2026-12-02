import { PanelItem, PanelRow } from "../../design-system/layout.tsx";
import type { AgentChoice } from "../../design-system/controls.tsx";
import { AgentField } from "../../design-system/controls.tsx";
import type { ChannelPanelState } from "./use-channel-panel.ts";
import type { ReactNode } from "react";
import { useChannelAgents } from "./use-channel-agents.ts";

const TEXT = {
  nobody: "No one",
  owner: "Owner",
  ownerHelp: "The agent that hears a message here that mentions no one.",
} as const;

const NO_ROUTED: readonly string[] = [];

interface PanelOwnerFieldProps {
  readonly panel: ChannelPanelState;
}

function useAgentChoices(panel: ChannelPanelState): readonly AgentChoice[] {
  const { listed } = useChannelAgents({ channel: panel.channel, routed: NO_ROUTED });
  return listed
    .filter((identity) => identity.kind === "agent" && identity.deactivated !== true)
    .map((identity) => ({ displayName: identity.displayName ?? null, name: identity.name }));
}

function ownerOf(owner: string): string {
  if (owner === "") {
    return TEXT.nobody;
  }
  return `@${owner}`;
}

export function PanelOwnerField(props: PanelOwnerFieldProps): ReactNode {
  const { panel } = props;
  const { fields } = panel.routing;
  const agents = useAgentChoices(panel);
  const handleOwner = panel.routing.editOwner;
  if (!panel.admin || fields.router !== "") {
    return <PanelRow detail={ownerOf(fields.owner)} title={TEXT.owner} />;
  }
  return (
    <PanelItem>
      <AgentField
        agents={agents}
        error={null}
        help={TEXT.ownerHelp}
        label={TEXT.owner}
        onEdit={handleOwner}
        required={false}
        value={fields.owner}
      />
    </PanelItem>
  );
}
