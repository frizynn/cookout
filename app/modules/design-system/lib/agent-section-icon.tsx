import { AgentIcon } from "./agent-icon.tsx";
import type { AgentIconName } from "./agent-icon.tsx";
import type { ReactNode } from "react";

interface SectionIconParts {
  readonly icon: AgentIconName;
  readonly phoneIcon: AgentIconName | null;
}

export function SectionIcon(parts: SectionIconParts): ReactNode {
  if (parts.phoneIcon === null) {
    return <AgentIcon name={parts.icon} />;
  }
  return (
    <>
      <span className="inline-flex max-md:hidden">
        <AgentIcon name={parts.icon} />
      </span>
      <span className="inline-flex md:hidden">
        <AgentIcon name={parts.phoneIcon} size={18} />
      </span>
    </>
  );
}
