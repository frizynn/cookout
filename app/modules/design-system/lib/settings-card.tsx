import type { ReactNode } from "react";
import { useId } from "react";

interface SettingsCardParts {
  readonly title: string;
  readonly count?: number;
  readonly children: ReactNode;
}

const CARD = "flex flex-col gap-[2px] rounded-[14px] border bg-surface p-[4px]";

export function SettingsCard(parts: SettingsCardParts): ReactNode {
  const id = useId();
  if (parts.title === "") {
    return <div className={CARD}>{parts.children}</div>;
  }
  return (
    <section aria-labelledby={id} className="flex flex-col gap-[6px]">
      <h3 className="flex items-center gap-[6px] px-[4px] text-[12px] font-medium text-muted-foreground" id={id}>
        {parts.title}
        {typeof parts.count === "number" && <span className="text-faint tabular-nums">{parts.count}</span>}
      </h3>
      <div className={CARD}>{parts.children}</div>
    </section>
  );
}
