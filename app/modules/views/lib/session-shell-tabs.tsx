import type { ReactNode } from "react";
import { TerminalTab } from "../../design-system/agent-page.tsx";

const TEXT = { close: "Close this terminal's tab", label: "Terminals" } as const;

const NEXT = 1;

function nameOf(index: number): string {
  return `Terminal ${String(index + NEXT)}`;
}

interface SessionShellTabsProps {
  readonly shells: readonly string[];
  readonly shell: string | null;
  readonly onShow: (shell: string) => void;
  readonly onClose: (shell: string) => void;
}

export function SessionShellTabs(props: SessionShellTabsProps): ReactNode {
  const handleShow = props.onShow;
  const handleClose = props.onClose;
  return (
    <div
      aria-label={TEXT.label}
      className="flex shrink-0 items-center gap-[4px] overflow-x-auto border-b px-[8px] py-[6px]"
      role="tablist"
    >
      {props.shells.map((each, index) => (
        <TerminalTab
          closeLabel={TEXT.close}
          current={each === props.shell}
          key={each}
          label={nameOf(index)}
          onClose={handleClose}
          onPress={handleShow}
          value={each}
        />
      ))}
    </div>
  );
}
