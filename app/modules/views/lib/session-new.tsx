import { HeaderPopover } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionNewTerminal } from "./session-new-terminal.tsx";
import { SessionOpen } from "./session-open.tsx";
import type { SessionPanelShown } from "./use-session-panel.ts";

const TEXT = { label: "New terminal or agent" } as const;

interface SessionNewProps {
  readonly view: HostSessionView;
  readonly panel: SessionPanelShown;
}

export function SessionNew(props: SessionNewProps): ReactNode {
  return (
    <HeaderPopover icon="plus" label={TEXT.label}>
      <SessionNewTerminal panel={props.panel} />
      <SessionOpen view={props.view} />
    </HeaderPopover>
  );
}
