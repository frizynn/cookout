import type { ReactNode } from "react";

interface NeedsYouButtonsProps {
  readonly children: ReactNode;
}

export function NeedsYouButtons(props: NeedsYouButtonsProps): ReactNode {
  return (
    <span className="mt-[8px] flex flex-wrap items-center gap-[8px]" data-needs-you>
      {props.children}
    </span>
  );
}
