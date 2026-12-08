import type { ReactNode } from "react";
import { useMemo } from "react";

interface SplitMeterBarParts {
  readonly count: number;
  readonly tone: "go" | "ask" | "off";
}

const TONES = { ask: "bg-mention-bar", go: "bg-link", off: "bg-switch-off" } as const;

export function SplitMeterBar(parts: SplitMeterBarParts): ReactNode {
  const { count } = parts;
  const style = useMemo(() => ({ flexGrow: count }), [count]);
  return (
    <span className={`rounded-full transition-[flex-grow] duration-200 ease-out ${TONES[parts.tone]}`} style={style} />
  );
}
