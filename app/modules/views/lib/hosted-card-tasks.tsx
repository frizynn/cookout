import { AgentSubhead, PanelButton, SettingsCard } from "../../design-system/agent-page.tsx";
import type { HostedTask } from "../../agent-sessions/hosted-agents.ts";
import { HostedTaskForm } from "./hosted-task-form.tsx";
import { HostedTaskLine } from "./hosted-task-line.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  heading: (count: number) => `Tareas · ${String(count)}`,
  new: "Nueva tarea",
  none: "Sin tareas programadas.",
} as const;

const NONE = 0;

function editingOf(view: HostedView): HostedTask | null {
  for (const task of view.tasks) {
    if (task.name === view.state.editing) {
      return task;
    }
  }
  return null;
}

function formOpen(view: HostedView): boolean {
  return view.state.drafting === "task" || view.state.editing !== null;
}

interface HostedCardTasksProps {
  readonly view: HostedView;
}

export function HostedCardTasks(props: HostedCardTasksProps): ReactNode {
  const { view } = props;
  const { store, tasks } = view;
  const handleNew = useCallback(() => {
    store.draft("task");
  }, [store]);
  return (
    <div className="flex flex-col gap-[6px]">
      <AgentSubhead title={TEXT.heading(tasks.length)}>
        <PanelButton icon="plus" label={TEXT.new} onClick={handleNew} tone="quiet" />
      </AgentSubhead>
      <SettingsCard title="">
        {tasks.length === NONE && <p className="px-[10px] py-[10px] text-[13px] text-faint">{TEXT.none}</p>}
        {tasks.map((task) => (
          <HostedTaskLine key={task.name} task={task} view={view} />
        ))}
      </SettingsCard>
      {formOpen(view) && (
        <HostedTaskForm
          key={`${String(view.state.changed)}-${String(view.state.editing)}`}
          task={editingOf(view)}
          view={view}
        />
      )}
    </div>
  );
}
