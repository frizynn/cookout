import { PanelGroup, PanelItem, PanelRow } from "../../design-system/layout.tsx";
import { BoardLimitsDialog } from "./board-limits-dialog.tsx";
import type { BoardLimitsEdit } from "./use-board-limits.ts";
import { Button } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { useBoardLimits } from "./use-board-limits.ts";

const TEXT = {
  edit: "Edit agent limits",
  label: "Agent limits, for the whole board",
  loading: "Loading…",
  mentions: "Agents one agent message may mention",
  turns: "Agent messages in a row in a thread",
} as const;

interface PanelLimitsProps {
  readonly admin: boolean;
}

function shown(edit: BoardLimitsEdit, pick: "agentMentions" | "agentTurns"): string {
  if (edit.failed !== null) {
    return edit.failed;
  }
  if (edit.limits === null) {
    return TEXT.loading;
  }
  return String(edit.limits[pick]);
}

export function PanelLimits(props: PanelLimitsProps): ReactNode {
  const edit = useBoardLimits();
  const handleEdit = edit.show;
  return (
    <PanelGroup label={TEXT.label}>
      <PanelRow detail={shown(edit, "agentMentions")} title={TEXT.mentions} />
      <PanelRow detail={shown(edit, "agentTurns")} title={TEXT.turns} />
      {props.admin && (
        <PanelItem>
          <Button disabled={edit.limits === null} onClick={handleEdit}>
            {TEXT.edit}
          </Button>
          <BoardLimitsDialog edit={edit} />
        </PanelItem>
      )}
    </PanelGroup>
  );
}
