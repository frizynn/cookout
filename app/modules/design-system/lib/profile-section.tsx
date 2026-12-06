import { GROUP_CARD, GROUP_LABEL } from "./group-card.ts";
import { InfoButton } from "./info-button.tsx";
import { ProfileSectionAction } from "./profile-section-action.tsx";
import type { ReactNode } from "react";
import type { SectionActionParts } from "./section-action.tsx";
import { useId } from "react";

interface ProfileSectionParts {
  readonly label: string;
  readonly info?: string | null;
  readonly action?: SectionActionParts | null;
  readonly children: ReactNode;
}

export function ProfileSection(parts: ProfileSectionParts): ReactNode {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col">
      <span className={`flex items-center gap-[4px] ${GROUP_LABEL}`}>
        <h4 id={id}>{parts.label}</h4>
        {typeof parts.info === "string" && <InfoButton label={`About ${parts.label}`} text={parts.info} />}
        <ProfileSectionAction action={parts.action ?? null} />
      </span>
      <div className={GROUP_CARD}>{parts.children}</div>
    </section>
  );
}
