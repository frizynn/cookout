import { ActionRow } from "../../design-system/layout.tsx";
import type { HostedTask } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { timeAgo } from "../../format/index.ts";
import { useCallback } from "react";

const TEXT = {
  delete: "Delete task",
  edit: "Change task",
  failing: (count: number, why: string) => `failed ${String(count)} times in a row: ${why}`,
  last: (when: string) => `last: ${when}`,
  never: "hasn't run yet",
  pause: "Pause task",
  paused: "paused",
  question: (name: string) => `Delete the task ${name}?`,
  resume: "Resume task",
  until: (when: string) => `until ${when}`,
} as const;

const SEPARATOR = " · ";
const EMPTY = {} as const;
const NONE = 0;

function lastOf(task: HostedTask): string {
  if (typeof task.last === "string") {
    return TEXT.last(timeAgo(task.last));
  }
  return TEXT.never;
}

function detailOf(task: HostedTask): string {
  const parts: string[] = [];
  if (!task.active) {
    parts.push(TEXT.paused);
  }
  if (typeof task.until === "string") {
    parts.push(TEXT.until(task.until));
  }
  parts.push(lastOf(task));
  if (task.failures > NONE) {
    parts.push(TEXT.failing(task.failures, task.problem ?? ""));
  }
  return parts.join(SEPARATOR);
}

function toneOf(task: HostedTask): "plain" | "alert" {
  if (task.failures > NONE) {
    return "alert";
  }
  return "plain";
}

interface HostedTaskRowProps {
  readonly view: HostedView;
  readonly task: HostedTask;
}

export function HostedTaskRow(props: HostedTaskRowProps): ReactNode {
  const { task, view } = props;
  const { store } = view;
  const target = task.name;
  const handlePause = useCallback(() => {
    store.change({ action: "task-pause", fields: EMPTY, target });
  }, [store, target]);
  const handleResume = useCallback(() => {
    store.change({ action: "task-resume", fields: EMPTY, target });
  }, [store, target]);
  const handleEdit = useCallback(() => {
    store.edit(target);
  }, [store, target]);
  const handleDelete = useCallback(() => {
    store.confirm({ change: { action: "task-delete", fields: EMPTY, target }, question: TEXT.question(target) });
  }, [store, target]);
  return (
    <ActionRow detail={detailOf(task)} title={`${task.when}${SEPARATOR}${task.does}`} tone={toneOf(task)}>
      {task.active && <IconActionButton icon="pause" label={TEXT.pause} onClick={handlePause} />}
      {!task.active && <IconActionButton icon="resume" label={TEXT.resume} onClick={handleResume} />}
      <IconActionButton icon="edit-title" label={TEXT.edit} onClick={handleEdit} />
      <IconActionButton icon="delete" label={TEXT.delete} onClick={handleDelete} />
    </ActionRow>
  );
}
