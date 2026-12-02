import type { ReactNode } from "react";

interface NavHeadingParts {
  readonly label: string;
  readonly children?: ReactNode;
}

export function NavHeading(parts: NavHeadingParts): ReactNode {
  return (
    <div className="sticky -top-1 z-10 flex items-center justify-between gap-2 bg-card pt-4 pr-4 pb-1.5 pl-5">
      <h2 className="text-[12.5px] font-medium text-muted-foreground">{parts.label}</h2>
      {parts.children}
    </div>
  );
}
