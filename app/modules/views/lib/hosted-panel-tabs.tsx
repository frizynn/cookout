import { HOSTED_SECTIONS, countIn } from "./hosted-sections.ts";
import type { HostedPanelShown } from "./use-hosted-panel.ts";
import type { HostedView } from "./use-hosted.ts";
import { PanelTab } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";

interface HostedPanelTabsProps {
  readonly view: HostedView;
  readonly panel: HostedPanelShown;
}

export function HostedPanelTabs(props: HostedPanelTabsProps): ReactNode {
  const { panel, view } = props;
  const handleShow = panel.show;
  return HOSTED_SECTIONS.map((section) => (
    <PanelTab
      count={countIn({ id: section.id, view })}
      icon={section.icon}
      key={section.id}
      label={section.label}
      onPress={handleShow}
      pressed={panel.section === section.id}
      value={section.id}
    />
  ));
}
