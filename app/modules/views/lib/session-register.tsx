import type { ReactNode, SubmitEvent } from "react";
import { useCallback, useRef } from "react";
import { Alert } from "../../design-system/content.tsx";
import type { HostSessionView } from "./use-host-session.ts";

const TEXT = {
  hint: "A mention of it in a channel reaches this session.",
  label: "Register as an agent",
  name: "Its @name",
  registered: (name: string): string => `Registered as @${name}. Mention it in a channel and it hears it.`,
  submit: "Register",
} as const;

const MENTION = /[^a-z0-9-]+/gu;
const NAME_LENGTH = 40;
const START = 0;

type Submitted = Readonly<Pick<SubmitEvent<HTMLFormElement>, "preventDefault">>;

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

function typed(input: Readonly<Pick<HTMLInputElement, "value">> | null): string {
  if (input === null) {
    return "";
  }
  return input.value.trim();
}

interface SessionRegisterProps {
  readonly view: HostSessionView;
}

export function SessionRegister(props: SessionRegisterProps): ReactNode {
  const { view } = props;
  const { chat, store, title } = view;
  const owner = ownerName(view);
  const name = useRef<HTMLInputElement>(null);
  const handleSubmit = useCallback(
    (event: Submitted) => {
      event.preventDefault();
      store.register({ description: "", displayName: title, name: typed(name.current), owner });
    },
    [owner, store, title],
  );
  return (
    <form aria-label={TEXT.label} className="flex flex-col gap-[6px] p-[2px]" onSubmit={handleSubmit}>
      <h3 className="px-[4px] pt-[2px] text-[12px] font-medium text-muted-foreground">{TEXT.label}</h3>
      <div className="flex items-center gap-[6px]">
        <input
          aria-label={TEXT.name}
          className="h-[32px] min-w-0 flex-1 rounded-[8px] border bg-background px-[10px] text-[13px] outline-none focus-visible:border-link max-md:h-[44px]"
          defaultValue={mentionOf(title)}
          ref={name}
          required
          type="text"
        />
        <button
          className="h-[32px] shrink-0 rounded-[8px] bg-strong px-[12px] text-[13px] font-medium text-strong-ink disabled:opacity-60 max-md:h-[44px]"
          disabled={chat.registering}
          type="submit"
        >
          {TEXT.submit}
        </button>
      </div>
      <p className="px-[4px] text-[12px] text-muted-foreground">{TEXT.hint}</p>
      {chat.registerRefusal !== null && <Alert>{chat.registerRefusal.message}</Alert>}
      {chat.registered !== null && (
        <p className="px-[4px] text-[13px] text-online">{TEXT.registered(chat.registered)}</p>
      )}
    </form>
  );
}
