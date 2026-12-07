import { NeedsYouButtons } from "./needs-you-buttons.tsx";
import type { ReactNode } from "react";

interface NeedsYouAlertRowProps {
  readonly title: string;
  readonly detail: string;
  readonly children: ReactNode;
}

export function NeedsYouAlertRow(props: NeedsYouAlertRowProps): ReactNode {
  return (
    <li className="flex flex-col rounded-[10px] px-[8px] py-[10px] transition-colors hover:bg-hover" data-look="row">
      <span className="text-[14px] font-semibold text-foreground">{props.title}</span>
      <span className="text-[12.5px] text-muted-foreground text-pretty">{props.detail}</span>
      <NeedsYouButtons>{props.children}</NeedsYouButtons>
    </li>
  );
}
