import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { TerminalScreen } from "../../design-system/layout.tsx";

const TEXT = { label: "Terminal", live: "live · read only", loading: "Reading the screen…" } as const;

interface SessionTerminalProps {
  readonly view: HostSessionView;
}

export function SessionTerminal(props: SessionTerminalProps): ReactNode {
  const { chat, title } = props.view;
  return <TerminalScreen label={TEXT.label} status={`${title} · ${TEXT.live}`} text={chat.screen ?? TEXT.loading} />;
}
