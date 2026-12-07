import type { DoneDay } from "./done-entries.ts";
import { DoneRow } from "./done-row.tsx";
import { GROUP_HEADING } from "./group-heading.ts";
import type { ReactNode } from "react";

interface DoneDaysProps {
  readonly days: readonly DoneDay[];
}

export function DoneDays(props: DoneDaysProps): ReactNode {
  return props.days.map((day) => (
    <section aria-label={day.label} className="mt-6 first:mt-0" key={day.label}>
      <h2 className={GROUP_HEADING}>{day.label}</h2>
      <ul className="flex flex-col rounded-[14px] border bg-raised p-[4px]" data-look="card">
        {day.entries.map((entry) => (
          <DoneRow entry={entry} key={entry.key} />
        ))}
      </ul>
    </section>
  ));
}
