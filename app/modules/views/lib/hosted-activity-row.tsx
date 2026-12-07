import { ActionRow } from "../../design-system/layout.tsx";
import type { HostedActivity } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { timeAgo } from "../../format/index.ts";
import { useCallback } from "react";

const TEXT = {
  kinds: { change: "Change", refused: "Refused", run: "Run", sent: "Sent" },
  undo: "Undo this change",
} as const;

const SEPARATOR = " · ";
const EMPTY = {} as const;

function detailOf(line: HostedActivity): string {
  const parts: string[] = [TEXT.kinds[line.kind], timeAgo(line.at)];
  if (typeof line.by === "string") {
    parts.push(line.by);
  }
  return parts.join(SEPARATOR);
}

function toneOf(line: HostedActivity): "plain" | "alert" {
  if (line.kind === "refused") {
    return "alert";
  }
  return "plain";
}

interface HostedActivityRowProps {
  readonly view: HostedView;
  readonly line: HostedActivity;
}

export function HostedActivityRow(props: HostedActivityRowProps): ReactNode {
  const { line, view } = props;
  const { store } = view;
  const target = line.ref;
  const handleUndo = useCallback(() => {
    store.change({ action: "undo", fields: EMPTY, target });
  }, [store, target]);
  return (
    <ActionRow detail={detailOf(line)} title={line.text} tone={toneOf(line)}>
      {line.undoable && <IconActionButton icon="undo" label={TEXT.undo} onClick={handleUndo} />}
    </ActionRow>
  );
}
