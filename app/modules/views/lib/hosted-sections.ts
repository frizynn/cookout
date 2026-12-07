import type { AgentIconName } from "../../design-system/agent-page.tsx";
import type { HostedPanelSection } from "../../layout/index.ts";

interface HostedSectionShown {
  readonly id: HostedPanelSection;
  readonly label: string;
  readonly icon: AgentIconName;
}

const HOSTED_SECTIONS: readonly HostedSectionShown[] = [
  { icon: "card", id: "card", label: "Ficha" },
  { icon: "file", id: "memory", label: "Memoria" },
  { icon: "book", id: "skills", label: "Skills" },
  { icon: "shield", id: "permissions", label: "Permisos" },
  { icon: "activity", id: "activity", label: "Actividad" },
];

const HEADER_SECTIONS = HOSTED_SECTIONS.filter((section) => section.id !== "card");

function sectionLabel(id: HostedPanelSection): string {
  for (const section of HOSTED_SECTIONS) {
    if (section.id === id) {
      return section.label;
    }
  }
  return id;
}

export { HEADER_SECTIONS, HOSTED_SECTIONS, type HostedSectionShown, sectionLabel };
