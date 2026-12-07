import { ACTIVITY_KINDS } from "./hosted-activity-kinds.ts";
import { AgentTimelineRow } from "../../design-system/agent-page.tsx";
import type { HostedActivity } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { clockIn } from "../../format/index.ts";
import { useCallback } from "react";

const TEXT = { undo: "Deshacer este cambio" } as const;

const SEPARATOR = " · ";
const EMPTY = {} as const;
const FIRST = 0;
const REST = 1;

function textOf(line: HostedActivity): string {
  if (line.kind !== "change" || typeof line.by !== "string" || line.by === "") {
    return line.text;
  }
  return `${line.by} ${line.text.charAt(FIRST).toLowerCase()}${line.text.slice(REST)}`;
}

function detailOf(line: HostedActivity): string {
  return [ACTIVITY_KINDS[line.kind].tag, line.by ?? "", line.text].filter((part) => part !== "").join(SEPARATOR);
}

interface HostedActivityRowProps {
  readonly view: HostedView;
  readonly line: HostedActivity;
}

export function HostedActivityRow(props: HostedActivityRowProps): ReactNode {
  const { line, view } = props;
  const { store } = view;
  const target = line.ref;
  const kind = ACTIVITY_KINDS[line.kind];
  const handleUndo = useCallback(() => {
    store.change({ action: "undo", fields: EMPTY, target });
  }, [store, target]);
  return (
    <AgentTimelineRow
      detail={detailOf(line)}
      icon={kind.icon}
      tag={kind.tag}
      text={textOf(line)}
      time={clockIn({ iso: line.at, timeZone: view.zone })}
      tone={kind.tone}
    >
      {line.undoable && <IconActionButton icon="undo" label={TEXT.undo} onClick={handleUndo} />}
    </AgentTimelineRow>
  );
}
