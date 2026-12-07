import type { ComponentType, ReactNode } from "react";
import { HostedActivityView } from "./hosted-activity.tsx";
import { HostedChatSection } from "./hosted-chat-section.tsx";
import { HostedMemoryView } from "./hosted-memory.tsx";
import { HostedPermissionsView } from "./hosted-permissions.tsx";
import type { HostedSection } from "../../paths/index.ts";
import { HostedSettingsView } from "./hosted-settings.tsx";
import { HostedSkillsView } from "./hosted-skills.tsx";
import { HostedTasksView } from "./hosted-tasks.tsx";
import type { HostedView } from "./use-hosted.ts";

interface SectionProps {
  readonly view: HostedView;
}

const SECTIONS: Readonly<Record<HostedSection, ComponentType<SectionProps>>> = {
  activity: HostedActivityView,
  chat: HostedChatSection,
  memory: HostedMemoryView,
  permissions: HostedPermissionsView,
  settings: HostedSettingsView,
  skills: HostedSkillsView,
  tasks: HostedTasksView,
};

function sectionOf(view: HostedView): HostedSection {
  if (view.maker && view.route.section !== "activity") {
    return "settings";
  }
  return view.route.section;
}

export function HostedBody(props: SectionProps): ReactNode {
  const Section = SECTIONS[sectionOf(props.view)];
  return <Section view={props.view} />;
}
