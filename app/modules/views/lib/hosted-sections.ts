import type { AgentIconName } from "../../design-system/agent-page.tsx";
import type { HostedPanelSection } from "../../layout/index.ts";
import type { HostedView } from "./use-hosted.ts";

interface HostedSectionShown {
  readonly id: HostedPanelSection;
  readonly label: string;
  readonly icon: AgentIconName;
}

const HOSTED_SECTIONS: readonly HostedSectionShown[] = [
  { icon: "card", id: "card", label: "Overview" },
  { icon: "file", id: "memory", label: "Memory" },
  { icon: "book", id: "skills", label: "Skills" },
  { icon: "shield", id: "permissions", label: "Permissions" },
  { icon: "activity", id: "activity", label: "Activity" },
];

const CARD_BUTTON = "Bot overview";

const HEADER_SECTIONS = HOSTED_SECTIONS.filter((section) => section.id !== "card");

function sectionLabel(id: HostedPanelSection): string {
  for (const section of HOSTED_SECTIONS) {
    if (section.id === id) {
      return section.label;
    }
  }
  return id;
}

function memoryCount(view: HostedView): number | null {
  if (view.memory === null) {
    return null;
  }
  return view.memory.files.length + view.memory.common.length;
}

function skillsCount(view: HostedView): number | null {
  if (view.skills === null) {
    return null;
  }
  return view.skills.using.length + view.skills.own.length;
}

interface Counted {
  readonly view: HostedView;
  readonly id: HostedPanelSection;
}

function countIn({ id, view }: Counted): number | null {
  if (id === "memory") {
    return memoryCount(view);
  }
  if (id === "skills") {
    return skillsCount(view);
  }
  return null;
}

export { CARD_BUTTON, HEADER_SECTIONS, HOSTED_SECTIONS, type HostedSectionShown, countIn, sectionLabel };
