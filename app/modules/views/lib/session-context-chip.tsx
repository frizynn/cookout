import { ContextRing, FootMenuItem, FootPopover, UsageRow } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import type { ShownStatus } from "./use-session-status.ts";
import { useCallback } from "react";

const TEXT = {
  compact: "Compact",
  compactDetail: "Summarize the chat to free context",
  label: (percent: number) => `Context ${String(percent)}% used`,
} as const;

interface SessionContextChipProps {
  readonly view: HostSessionView;
  readonly shown: ShownStatus;
  readonly percent: number;
}

export function SessionContextChip(props: SessionContextChipProps): ReactNode {
  const { view } = props;
  const handleCompact = useCallback(() => {
    view.store.send("/compact", view.working, []);
  }, [view.store, view.working]);
  return (
    <FootPopover
      label={TEXT.label(props.percent)}
      trigger={
        <>
          <ContextRing percent={props.percent} />
          {`${String(props.percent)}%`}
        </>
      }
    >
      {props.shown.rows.map((row) => (
        <UsageRow detail={row.detail} key={row.label} label={row.label} percent={row.percent} />
      ))}
      <div className="mt-[2px] border-t pt-[4px]">
        <FootMenuItem current={false} detail={TEXT.compactDetail} label={TEXT.compact} onPick={handleCompact} />
      </div>
    </FootPopover>
  );
}
