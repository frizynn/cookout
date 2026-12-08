import type { ReactNode } from "react";

interface ProfileNameParts {
  readonly name: string;
  readonly note: string;
}

export function ProfileName(parts: ProfileNameParts): ReactNode {
  return (
    <span className="flex min-w-0 flex-col gap-[2px]">
      <span className="truncate text-[16px] font-semibold">{parts.name}</span>
      <span className="truncate text-[12.5px] text-muted-foreground">{parts.note}</span>
    </span>
  );
}
