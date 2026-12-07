import { useCallback, useRef } from "react";
import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionTemplateButton } from "./session-template-button.tsx";
import { hrefOf } from "../../paths/index.ts";

const TEXT = {
  heading: "New agent in this folder",
  opened: "Opened. Show its terminal",
  task: "Task (optional)",
  taskHint: "What it should do, if the template takes one",
} as const;

const NONE = 0;

function typed(input: Readonly<Pick<HTMLInputElement, "value">> | null): string {
  if (input === null) {
    return "";
  }
  return input.value.trim();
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
  const task = useRef<HTMLInputElement>(null);
  const handlePick = useCallback(
    (template: string) => {
      store.open({ task: typed(task.current), template });
    },
    [store],
  );
  const templates = chat.templates ?? [];
  if (templates.length === NONE) {
    return null;
  }
  return (
    <section aria-label={TEXT.heading} className="flex flex-col gap-[6px]">
      <h3 className="px-[6px] pt-[4px] text-[12px] font-medium text-muted-foreground">{TEXT.heading}</h3>
      <input
        aria-label={TEXT.task}
        className="h-[32px] rounded-[8px] border bg-background px-[10px] text-[13px] outline-none focus-visible:border-link max-md:h-[44px]"
        placeholder={TEXT.taskHint}
        ref={task}
        type="text"
      />
      {templates.map((template) => (
        <SessionTemplateButton
          busy={chat.opening}
          description={template.description}
          key={template.name}
          name={template.name}
          onPick={handlePick}
        />
      ))}
      {chat.openRefusal !== null && <Alert>{chat.openRefusal.message}</Alert>}
      {chat.opened !== null && (
        <a
          className="px-[8px] text-[13px] text-online underline"
          href={hrefOf({ host: hostOf(listed), name: "session", session: chat.opened, tab: "terminal" })}
        >
          {TEXT.opened}
        </a>
      )}
    </section>
  );
}
