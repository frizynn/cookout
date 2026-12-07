import { AgentRow } from "../../design-system/agent-page.tsx";
import type { HostedTask } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { agoIn } from "../../format/index.ts";
import { useCallback } from "react";

const TEXT = {
  delete: "Borrar la tarea",
  edit: "Cambiar la tarea",
  failing: (count: number) => `falló ${String(count)} seguidas`,
  last: (when: string) => `última: ${when}`,
  never: "todavía no corrió",
  pause: "Pausar la tarea",
  paused: "pausada",
  question: (name: string) => `¿Borrar la tarea ${name}?`,
  resume: "Reanudar la tarea",
} as const;

const SEPARATOR = " · ";
const EMPTY = {} as const;
const NONE = 0;

function whenOf(task: HostedTask): string {
  if (!task.active) {
    return `${task.when}${SEPARATOR}${TEXT.paused}`;
  }
  if (task.failures > NONE) {
    return `${task.when}${SEPARATOR}${TEXT.failing(task.failures)}`;
  }
  return task.when;
}

function lastOf(task: HostedTask, zone: string): string {
  if (typeof task.last === "string") {
    return TEXT.last(agoIn({ iso: task.last, timeZone: zone }));
  }
  return TEXT.never;
}

interface HostedTaskLineProps {
  readonly view: HostedView;
  readonly task: HostedTask;
}

export function HostedTaskLine(props: HostedTaskLineProps): ReactNode {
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
    <AgentRow
      detail={whenOf(task)}
      muted={!task.active}
      title={task.name}
      tip={[task.does, lastOf(task, view.zone), task.problem ?? ""].filter((part) => part !== "").join(SEPARATOR)}
    >
      {task.active && <IconActionButton icon="pause" label={TEXT.pause} onClick={handlePause} />}
      {!task.active && <IconActionButton icon="resume" label={TEXT.resume} onClick={handleResume} />}
      <IconActionButton icon="edit-title" label={TEXT.edit} onClick={handleEdit} />
      <IconActionButton icon="delete" label={TEXT.delete} onClick={handleDelete} />
    </AgentRow>
  );
}
