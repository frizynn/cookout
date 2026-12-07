import { RowActions, RowIconButton } from "../../design-system/feed.tsx";
import type { DoneEntry } from "./done-entries.ts";
import { DoneKindIcon } from "./done-kind-icon.tsx";
import type { ReactNode } from "react";

const BACK = "Back to Open";

interface DoneRowProps {
  readonly entry: DoneEntry;
}

export function DoneRow(props: DoneRowProps): ReactNode {
  const { entry } = props;
  const handleBack = entry.back;
  return (
    <li
      className="group/row relative flex min-h-[48px] items-center gap-[12px] rounded-[10px] px-[8px] py-[6px] transition-colors hover:bg-hover"
      data-look="row"
    >
      <DoneKindIcon kind={entry.kind} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[13.5px] text-foreground">{entry.title}</span>
        <span className="truncate text-[12.5px] text-muted-foreground">{entry.detail}</span>
      </span>
      <RowActions>
        <RowIconButton icon="mark-unread" label={BACK} onClick={handleBack} />
      </RowActions>
    </li>
  );
}
