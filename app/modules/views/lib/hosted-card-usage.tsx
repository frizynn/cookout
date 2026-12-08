import { BarSparkline, SettingsCard } from "../../design-system/agent-page.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { usageOf } from "./hosted-card-text.ts";

const ONE = 1;

const TEXT = {
  days: (count: number) => `Corridas por día, los últimos ${String(count)} días`,
  first: (count: number) => `hace ${String(count - ONE)} días`,
  heading: (count: number) => `Uso · ${String(count)} días`,
  today: "Hoy",
} as const;

interface HostedCardUsageProps {
  readonly view: HostedView;
}

export function HostedCardUsage(props: HostedCardUsageProps): ReactNode {
  const { usage } = props.view;
  if (usage === null) {
    return null;
  }
  const count = usage.days.length;
  return (
    <SettingsCard title={TEXT.heading(count)}>
      <div className="flex flex-col gap-[10px] px-[10px] pt-[8px] pb-[6px]">
        <p className="text-[13px] font-medium tabular-nums">{usageOf(usage)}</p>
        <BarSparkline days={usage.days} first={TEXT.first(count)} label={TEXT.days(count)} last={TEXT.today} />
      </div>
    </SettingsCard>
  );
}
