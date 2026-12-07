import { Page, PanelGroup } from "../../design-system/layout.tsx";
import { HostedNotices } from "./hosted-notices.tsx";
import type { HostedTask } from "../../agent-sessions/hosted-agents.ts";
import { HostedTaskForm } from "./hosted-task-form.tsx";
import { HostedTaskRow } from "./hosted-task-row.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { label: "Tasks", list: "Scheduled tasks", none: "No scheduled tasks yet." } as const;
const NONE = 0;

function editingOf(view: HostedView): HostedTask | null {
  for (const task of view.tasks) {
    if (task.name === view.state.editing) {
      return task;
    }
  }
  return null;
}

function formKey(view: HostedView): string {
  return `${String(view.state.changed)}-${String(view.state.editing)}`;
}

interface HostedTasksViewProps {
  readonly view: HostedView;
}

export function HostedTasksView(props: HostedTasksViewProps): ReactNode {
  const { view } = props;
  const { tasks } = view;
  const editing = editingOf(view);
  return (
    <Page label={TEXT.label}>
      <HostedNotices view={view} />
      <PanelGroup label={TEXT.list}>
        {tasks.length === NONE && <p className="px-[8px] py-[10px] text-[13px] text-faint">{TEXT.none}</p>}
        {tasks.map((task) => (
          <HostedTaskRow key={task.name} task={task} view={view} />
        ))}
      </PanelGroup>
      <HostedTaskForm key={formKey(view)} task={editing} view={view} />
    </Page>
  );
}
