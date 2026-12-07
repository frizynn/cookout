import type { ComponentProps, ReactNode } from "react";
import type { DoneNote, UnreadState } from "../../unread/index.ts";
import { ForYouNotices } from "./for-you-notices.tsx";
import type { InboxRows } from "./use-inbox-rows.ts";
import { InboxSection } from "./inbox-section.tsx";
import type { InboxSelection } from "../../paths/index.ts";
import { NeedsYouAlerts } from "./needs-you-alerts.tsx";
import type { NoticeActions } from "./for-you-notices.tsx";
import { needsYouCountOf } from "./open-count.ts";

const NONE = 0;

const TEXT = { needsYou: "Needs you", updates: "Updates" } as const;

type Loaded = Extract<UnreadState, { readonly status: "loaded" }>;

interface InboxSectionsProps {
  readonly actions: ComponentProps<typeof InboxSection>["actions"];
  readonly unread: Loaded;
  readonly me: string;
  readonly rows: InboxRows;
  readonly selected: InboxSelection | null;
  readonly notices: NoticeActions;
  readonly alertStore: ComponentProps<typeof NeedsYouAlerts>["store"];
  readonly doneNote: DoneNote;
}

export function InboxSections(props: InboxSectionsProps): ReactNode {
  const { me, rows, selected, unread } = props;
  return (
    <>
      <InboxSection
        actions={props.actions}
        besides={needsYouCountOf(unread)}
        me={me}
        rows={rows}
        selected={selected}
        title={TEXT.needsYou}
        withRows={false}
      >
        <ForYouNotices
          actions={props.notices}
          deactivated={unread.deactivatedQuietAgents}
          joinRequests={unread.agentJoinRequests}
          nudges={unread.nudges}
          offers={unread.deactivationOffers}
        />
        <NeedsYouAlerts
          alerts={unread.alerts}
          doneNote={props.doneNote}
          sessionList={props.notices.sessionList}
          store={props.alertStore}
        />
      </InboxSection>
      <InboxSection
        actions={props.actions}
        besides={NONE}
        me={me}
        rows={rows}
        selected={selected}
        title={TEXT.updates}
        withRows
      />
    </>
  );
}
