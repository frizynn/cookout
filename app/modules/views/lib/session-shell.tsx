import type { ReactNode } from "react";
import { SessionTerminal } from "./session-terminal.tsx";
import { useMemo } from "react";

const TEXT = { title: "Terminal" } as const;

interface SessionShellProps {
  readonly host: string;
  readonly shell: string;
}

export function SessionShell(props: SessionShellProps): ReactNode {
  const { host, shell } = props;
  const route = useMemo(
    () => ({ host, name: "session" as const, session: shell, tab: "terminal" as const }),
    [host, shell],
  );
  return <SessionTerminal route={route} title={TEXT.title} />;
}
