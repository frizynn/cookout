import type { ComponentType, ReactNode } from "react";
import { HostedActivityView } from "./hosted-activity.tsx";
import { HostedCard } from "./hosted-card.tsx";
import { HostedMemoryView } from "./hosted-memory.tsx";
import type { HostedPanelSection } from "../../layout/index.ts";
import { HostedPermissionsView } from "./hosted-permissions.tsx";
import { HostedSkillsView } from "./hosted-skills.tsx";
import type { HostedView } from "./use-hosted.ts";

interface SectionProps {
  readonly view: HostedView;
}

const BODIES: Readonly<Record<HostedPanelSection, ComponentType<SectionProps>>> = {
  activity: HostedActivityView,
  card: HostedCard,
  memory: HostedMemoryView,
  permissions: HostedPermissionsView,
  skills: HostedSkillsView,
};

interface HostedSectionBodyProps extends SectionProps {
  readonly section: HostedPanelSection;
}

export function HostedSectionBody(props: HostedSectionBodyProps): ReactNode {
  const Body = BODIES[props.section];
  return <Body view={props.view} />;
}
