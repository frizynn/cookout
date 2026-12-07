import { FormArea, FormLine, OpenForm } from "../../design-system/layout.tsx";
import type { HostedTask } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  change: (name: string) => `Change ${name}`,
  does: "What it does, such as: agente: send the week's sales summary",
  label: "New task",
  name: "Name: lowercase letters, digits and dashes",
  save: "Save task",
  until: "Until (optional), such as 2026-12-31",
  when: "When, such as mon 09:00, lun-vie 10:45 or cada 30m",
} as const;

const DOES_ROWS = 3;

interface HostedTaskFormProps {
  readonly view: HostedView;
  readonly task: HostedTask | null;
}

function labelOf(task: HostedTask | null): string {
  if (task === null) {
    return TEXT.label;
  }
  return TEXT.change(task.name);
}

interface TaskValues {
  readonly name: string;
  readonly when: string;
  readonly does: string;
  readonly until: string;
}

function valuesOf(task: HostedTask | null): TaskValues {
  if (task === null) {
    return { does: "", name: "", until: "", when: "" };
  }
  return { does: task.does, name: task.name, until: task.until ?? "", when: task.when };
}

export function HostedTaskForm(props: HostedTaskFormProps): ReactNode {
  const { task, view } = props;
  const { store } = view;
  const values = valuesOf(task);
  const handleSubmit = useCallback(
    (sent: Readonly<Record<string, string>>) => {
      const { name = "", ...fields } = sent;
      store.change({ action: "task-save", fields, target: name });
    },
    [store],
  );
  return (
    <OpenForm busy={view.state.busy} label={labelOf(task)} onSubmit={handleSubmit} submit={TEXT.save}>
      <FormLine label={TEXT.name} name="name" required value={values.name} />
      <FormLine label={TEXT.when} name="when" required value={values.when} />
      <FormArea label={TEXT.does} name="does" rows={DOES_ROWS} value={values.does} />
      <FormLine label={TEXT.until} name="until" required={false} value={values.until} />
    </OpenForm>
  );
}
