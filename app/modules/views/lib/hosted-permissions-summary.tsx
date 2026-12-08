import type { HostedTool } from "../../agent-sessions/hosted-agents.ts";
import type { ReactNode } from "react";
import { SplitMeter } from "../../design-system/agent-page.tsx";
import { permissionSummary } from "./hosted-permission-summary.ts";
import { useLiveValues } from "../../design-system/live-values.ts";
import { useMemo } from "react";

const TEXT = {
  alone: "hace solo",
  asks: "pregunta",
  never: "nunca",
} as const;

interface HostedPermissionsSummaryProps {
  readonly tools: readonly HostedTool[];
}

export function HostedPermissionsSummary(props: HostedPermissionsSummaryProps): ReactNode {
  const values = useLiveValues();
  const { alone, asks, never } = permissionSummary({ tools: props.tools, values });
  const parts = useMemo(
    () =>
      [
        { count: alone, label: TEXT.alone, tone: "go" },
        { count: asks, label: TEXT.asks, tone: "ask" },
        { count: never, label: TEXT.never, tone: "off" },
      ] as const,
    [alone, asks, never],
  );
  return <SplitMeter parts={parts} />;
}
