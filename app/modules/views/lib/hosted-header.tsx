import { AgentHeader, AgentHeaderTools, AgentSectionButton } from "../../design-system/agent-page.tsx";
import { CARD_BUTTON, HEADER_SECTIONS } from "./hosted-sections.ts";
import { HostedConversations } from "./hosted-conversations.tsx";
import type { HostedPanelShown } from "./use-hosted-panel.ts";
import { HostedSectionButtons } from "./hosted-section-buttons.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { StatusPill } from "../../design-system/layout.tsx";
import { stateOf } from "./hosted-state.ts";

const TEXT = { tools: "Secciones del bot" } as const;

interface HostedHeaderProps {
  readonly view: HostedView;
  readonly panel: HostedPanelShown;
}

export function HostedHeader(props: HostedHeaderProps): ReactNode {
  const { panel, view } = props;
  const state = stateOf(view);
  const handleShow = panel.show;
  return (
    <AgentHeader face={view.face} name={view.title}>
      <StatusPill label={state.label} tone={state.tone} />
      <HostedConversations view={view} />
      <AgentHeaderTools besidePanel={panel.open} label={TEXT.tools}>
        <HostedSectionButtons panel={panel} sections={HEADER_SECTIONS} wide />
        <AgentSectionButton
          icon="panel"
          label={CARD_BUTTON}
          onPress={handleShow}
          phoneIcon="info"
          pressed={panel.open && panel.section === "card"}
          value="card"
        />
      </AgentHeaderTools>
    </AgentHeader>
  );
}
