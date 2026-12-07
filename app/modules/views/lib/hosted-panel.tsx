import { AgentPanel, AgentPanelBody, AgentPanelHead } from "../../design-system/agent-page.tsx";
import { HOSTED_SECTIONS, sectionLabel } from "./hosted-sections.ts";
import { HostedNotices } from "./hosted-notices.tsx";
import type { HostedPanelShown } from "./use-hosted-panel.ts";
import { HostedSectionBody } from "./hosted-section-body.tsx";
import { HostedSectionButtons } from "./hosted-section-buttons.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { close: "Cerrar el panel" } as const;

interface HostedPanelProps {
  readonly view: HostedView;
  readonly panel: HostedPanelShown;
}

function isWide(view: HostedView, panel: HostedPanelShown): boolean {
  return panel.section === "memory" && view.state.file !== null;
}

export function HostedPanel(props: HostedPanelProps): ReactNode {
  const { panel, view } = props;
  const label = sectionLabel(panel.section);
  const handleClose = panel.close;
  return (
    <AgentPanel closeLabel={TEXT.close} label={label} onClose={handleClose} wide={isWide(view, panel)}>
      <AgentPanelHead closeLabel={TEXT.close} onClose={handleClose} title={label}>
        <HostedSectionButtons named panel={panel} sections={HOSTED_SECTIONS} />
      </AgentPanelHead>
      <AgentPanelBody label={label}>
        <HostedNotices view={view} />
        <HostedSectionBody section={panel.section} view={view} />
      </AgentPanelBody>
    </AgentPanel>
  );
}
