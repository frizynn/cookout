import { PanelGroup, PanelItem } from "../../design-system/layout.tsx";
import type { Identity } from "../../sdk/index.ts";
import { JoinedLine } from "./joined-line.tsx";
import { MutedLines } from "../../design-system/content.tsx";
import type { ReactNode } from "react";

const TEXT = { label: "Details" } as const;

interface ProfileDetailsProps {
  readonly identity: Identity;
  readonly description: string | null;
}

export function ProfileDetails(props: ProfileDetailsProps): ReactNode {
  return (
    <PanelGroup label={TEXT.label}>
      {props.description !== null && (
        <PanelItem>
          <MutedLines>{props.description}</MutedLines>
        </PanelItem>
      )}
      <PanelItem>
        <JoinedLine time={props.identity.createdAt} />
      </PanelItem>
    </PanelGroup>
  );
}
