import { PanelEmptyRow } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import type { SessionPanelShown } from "./use-session-panel.ts";
import { useNewShell } from "./use-new-shell.ts";

const TEXT = { terminal: "New terminal" } as const;

interface SessionNewTerminalProps {
  readonly panel: SessionPanelShown;
}

export function SessionNewTerminal(props: SessionNewTerminalProps): ReactNode {
  const handleTerminal = useNewShell(props.panel);
  return (
    <ul className="flex flex-col">
      <PanelEmptyRow icon="terminal" keys="" label={TEXT.terminal} onPress={handleTerminal} value="shell" />
    </ul>
  );
}
