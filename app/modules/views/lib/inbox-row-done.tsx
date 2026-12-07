import { RowActions, RowIconButton } from "../../design-system/feed.tsx";
import type { InboxRow } from "../../unread/index.ts";
import type { InboxRowActions } from "./use-inbox-row-menu.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const LABEL = "Mark done";

interface InboxRowDoneProps {
  readonly actions: InboxRowActions | null;
  readonly row: InboxRow;
}

export function InboxRowDone(props: InboxRowDoneProps): ReactNode {
  const { actions, row } = props;
  const handleDone = useCallback(() => {
    if (actions !== null) {
      actions.markDone(row);
    }
  }, [actions, row]);
  return (
    actions !== null && (
      <RowActions>
        <RowIconButton icon="mark-read" label={LABEL} onClick={handleDone} />
      </RowActions>
    )
  );
}
