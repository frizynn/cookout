import type { ReactNode } from "react";
import { SplitMeterBar } from "./split-meter-bar.tsx";
import { SplitMeterCount } from "./split-meter-count.tsx";

interface SplitMeterPart {
  readonly label: string;
  readonly count: number;
  readonly tone: "go" | "ask" | "off";
}

interface SplitMeterParts {
  readonly parts: readonly SplitMeterPart[];
}

const NONE = 0;

export function SplitMeter(meter: SplitMeterParts): ReactNode {
  const shown = meter.parts.filter((part) => part.count > NONE);
  return (
    <div className="flex flex-col gap-[8px] px-[10px] pt-[10px] pb-[6px]">
      <p className="text-[12.5px] text-muted-foreground">
        {meter.parts.map((part) => (
          <SplitMeterCount count={part.count} key={part.label} label={part.label} />
        ))}
      </p>
      <div aria-hidden="true" className="flex h-[4px] gap-[3px]">
        {shown.map((part) => (
          <SplitMeterBar count={part.count} key={part.label} tone={part.tone} />
        ))}
      </div>
    </div>
  );
}
