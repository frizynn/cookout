import { AgentSectionButton, AgentWideOnly } from "../../design-system/agent-page.tsx";
import type { HostedPanelShown } from "./use-hosted-panel.ts";
import type { HostedSectionShown } from "./hosted-sections.ts";
import type { ReactNode } from "react";

interface HostedSectionButtonsProps {
  readonly panel: HostedPanelShown;
  readonly sections: readonly HostedSectionShown[];
  readonly named?: boolean;
  readonly wide?: boolean;
}

export function HostedSectionButtons(props: HostedSectionButtonsProps): ReactNode {
  const { panel } = props;
  const handleShow = panel.show;
  const buttons = props.sections.map((section) => (
    <AgentSectionButton
      icon={section.icon}
      key={section.id}
      label={section.label}
      named={props.named === true}
      onPress={handleShow}
      pressed={panel.open && panel.section === section.id}
      value={section.id}
    />
  ));
  if (props.wide === true) {
    return <AgentWideOnly>{buttons}</AgentWideOnly>;
  }
  return buttons;
}
