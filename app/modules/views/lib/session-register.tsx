import { useCallback, useMemo } from "react";
import { Alert } from "../../design-system/content.tsx";
import { FieldsForm } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";

const TEXT = {
  description: "What it does",
  displayName: "Display name",
  label: "Register as agent",
  name: "Name (its @mention)",
  owner: "Owner",
  registered: (name: string) => `Registered as @${name}. Mention it in a channel and it hears it.`,
  submit: "Register",
} as const;

const MENTION = /[^a-z0-9-]+/gu;
const NAME_LENGTH = 40;
const START = 0;

function mentionOf(title: string): string {
  return title
    .toLowerCase()
    .replaceAll(MENTION, "-")
    .replaceAll(/^-+|-+$/gu, "")
    .slice(START, NAME_LENGTH);
}

function ownerName(view: HostSessionView): string {
  if (view.listed !== null && typeof view.listed.owner === "string") {
    return view.listed.owner;
  }
  return view.me;
}

interface RegisterField {
  readonly label: string;
  readonly name: string;
  readonly required: boolean;
  readonly value: string;
}

interface Filling {
  readonly title: string;
  readonly owner: string;
}

function fieldsOf({ owner, title }: Filling): readonly RegisterField[] {
  return [
    { label: TEXT.name, name: "name", required: true, value: mentionOf(title) },
    { label: TEXT.displayName, name: "displayName", required: true, value: title },
    { label: TEXT.owner, name: "owner", required: true, value: owner },
    { label: TEXT.description, name: "description", required: false, value: "" },
  ];
}

interface SessionRegisterProps {
  readonly view: HostSessionView;
}

export function SessionRegister(props: SessionRegisterProps): ReactNode {
  const { view } = props;
  const { chat, store } = view;
  const handleSubmit = useCallback(
    (values: Readonly<Record<string, string>>) => {
      store.register({
        description: values["description"] ?? "",
        displayName: values["displayName"] ?? "",
        name: values["name"] ?? "",
        owner: values["owner"] ?? "",
      });
    },
    [store],
  );
  const owner = ownerName(view);
  const fields = useMemo(() => fieldsOf({ owner, title: view.title }), [owner, view.title]);
  return (
    <FieldsForm busy={chat.registering} fields={fields} label={TEXT.label} onSubmit={handleSubmit} submit={TEXT.submit}>
      {chat.registerRefusal !== null && <Alert>{chat.registerRefusal.message}</Alert>}
      {chat.registered !== null && <p className="text-[13px] text-online">{TEXT.registered(chat.registered)}</p>}
    </FieldsForm>
  );
}
