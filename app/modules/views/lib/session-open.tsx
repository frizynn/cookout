import { Alert } from "../../design-system/content.tsx";
import { FieldsForm } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { hrefOf } from "../../paths/index.ts";
import { useCallback } from "react";

const TEXT = {
  label: "Open a terminal or agent here",
  opened: "Opened. Show its terminal",
  submit: "Open",
  task: "Task (optional)",
  template: "Template",
  templates: (names: string) => `Templates on this host: ${names}`,
} as const;

const SEPARATOR = ", ";

interface OpenField {
  readonly label: string;
  readonly name: string;
  readonly required: boolean;
  readonly value: string;
}

function fieldsOf(first: string): readonly OpenField[] {
  return [
    { label: TEXT.template, name: "template", required: true, value: first },
    { label: TEXT.task, name: "task", required: false, value: "" },
  ];
}

function namesOf(templates: HostSessionView["chat"]["templates"]): readonly string[] {
  if (templates === null) {
    return [];
  }
  return templates.map((template) => template.name);
}

function firstOf(names: readonly string[]): string {
  const [first = ""] = names;
  return first;
}

function hostOf(listed: HostSessionView["listed"]): string {
  if (listed === null) {
    return "";
  }
  return listed.host;
}

interface SessionOpenProps {
  readonly view: HostSessionView;
}

export function SessionOpen(props: SessionOpenProps): ReactNode {
  const { chat, listed, store } = props.view;
  const names = namesOf(chat.templates);
  const first = firstOf(names);
  const fields = fieldsOf(first);
  const handleSubmit = useCallback(
    (values: Readonly<Record<string, string>>) => {
      store.open({ task: values["task"] ?? "", template: values["template"] ?? "" });
    },
    [store],
  );
  const host = hostOf(listed);
  if (first === "") {
    return null;
  }
  return (
    <FieldsForm busy={chat.opening} fields={fields} label={TEXT.label} onSubmit={handleSubmit} submit={TEXT.submit}>
      <p className="text-[12.5px] text-muted-foreground">{TEXT.templates(names.join(SEPARATOR))}</p>
      {chat.openRefusal !== null && <Alert>{chat.openRefusal.message}</Alert>}
      {chat.opened !== null && (
        <a
          className="text-[13px] text-online underline"
          href={hrefOf({ host, name: "session", session: chat.opened, tab: "terminal" })}
        >
          {TEXT.opened}
        </a>
      )}
    </FieldsForm>
  );
}
