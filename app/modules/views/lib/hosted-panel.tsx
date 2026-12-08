import { AgentPanel, AgentPanelBody, AgentPanelHead } from "../../design-system/agent-page.tsx";
import { HostedNotices } from "./hosted-notices.tsx";
import type { HostedPanelShown } from "./use-hosted-panel.ts";
import { HostedPanelTabs } from "./hosted-panel-tabs.tsx";
import { HostedSectionBody } from "./hosted-section-body.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { sectionLabel } from "./hosted-sections.ts";

const TEXT = { close: "Cerrar el panel" } as const;

interface HostedPanelProps {
  readonly view: HostedView;
  readonly panel: HostedPanelShown;
}

function isWide(view: HostedView, panel: HostedPanelShown): boolean {
  return (panel.section === "memory" || panel.section === "skills") && view.state.file !== null;
}

export function HostedPanel(props: HostedPanelProps): ReactNode {
  const { panel, view } = props;
  const label = sectionLabel(panel.section);
  const handleClose = panel.close;
  return (
    <AgentPanel closeLabel={TEXT.close} label={label} onClose={handleClose} wide={isWide(view, panel)}>
      <AgentPanelHead closeLabel={TEXT.close} onClose={handleClose} title={label}>
        <HostedPanelTabs panel={panel} view={view} />
      </AgentPanelHead>
      <AgentPanelBody label={label}>
        <HostedNotices view={view} />
        <HostedSectionBody section={panel.section} view={view} />
      </AgentPanelBody>
    </AgentPanel>
  );
}
