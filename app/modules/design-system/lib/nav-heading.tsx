import type { ReactNode } from "react";

interface NavHeadingParts {
  readonly label: string;
  readonly children?: ReactNode;
}

export function NavHeading(parts: NavHeadingParts): ReactNode {
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between gap-2 bg-card px-[4px] pt-[14px] pb-[6px] first:pt-0">
      <h2 className="text-[12.5px] leading-[1.4] font-normal text-muted-foreground">{parts.label}</h2>
      {parts.children}
    </div>
  );
}
