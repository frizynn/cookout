import { GROUP_CARD, GROUP_LABEL } from "./group-card.ts";
import type { ReactNode } from "react";
import { useId } from "react";

interface ProfileSectionParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function ProfileSection(parts: ProfileSectionParts): ReactNode {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col">
      <h4 className={GROUP_LABEL} id={id}>
        {parts.label}
      </h4>
      <div className={GROUP_CARD}>{parts.children}</div>
    </section>
  );
}
