import { HeaderPopover } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { PanelEmptyRow } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { SessionOpen } from "./session-open.tsx";
import type { SessionPanelShown } from "./use-session-panel.ts";
import { useCallback } from "react";

const TEXT = { label: "New terminal or agent", terminal: "New terminal" } as const;

interface SessionNewProps {
  readonly view: HostSessionView;
  readonly panel: SessionPanelShown;
  readonly keys: string;
}

export function SessionNew(props: SessionNewProps): ReactNode {
  const { panel } = props;
  const { layout, place, store } = panel;
  const handleTerminal = useCallback(() => {
    layout.showSessionTab("terminal");
    store.openShell(place);
  }, [layout, place, store]);
  return (
    <HeaderPopover icon="plus" label={TEXT.label}>
      <ul className="flex flex-col">
        <PanelEmptyRow icon="terminal" keys={props.keys} label={TEXT.terminal} onPress={handleTerminal} value="shell" />
      </ul>
      <SessionOpen view={props.view} />
    </HeaderPopover>
  );
}
