import { MutedLines, ProfileSection } from "../../design-system/content.tsx";
import type { Identity } from "../../sdk/index.ts";
import { JoinedLine } from "./joined-line.tsx";
import type { ReactNode } from "react";

const TEXT = { label: "Details" } as const;

interface ProfileDetailsProps {
  readonly identity: Identity;
  readonly description: string | null;
}

export function ProfileDetails(props: ProfileDetailsProps): ReactNode {
  return (
    <ProfileSection label={TEXT.label}>
      {props.description !== null && <MutedLines>{props.description}</MutedLines>}
      <JoinedLine time={props.identity.createdAt} />
    </ProfileSection>
  );
}
