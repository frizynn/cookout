import type { ReactNode } from "react";
import { SectionAction } from "./section-action.tsx";
import type { SectionActionParts } from "./section-action.tsx";

interface ProfileSectionActionParts {
  readonly action: SectionActionParts | null;
}

export function ProfileSectionAction(parts: ProfileSectionActionParts): ReactNode {
  if (parts.action === null) {
    return null;
  }
  const handleClick = parts.action.onClick;
  return <SectionAction expanded={parts.action.expanded} label={parts.action.label} onClick={handleClick} />;
}
