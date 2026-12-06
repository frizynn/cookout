import type { ReactNode } from "react";

interface AvatarGroupParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function AvatarGroup(parts: AvatarGroupParts): ReactNode {
  return (
    <fieldset aria-label={parts.label} className="flex flex-col gap-2 empty:hidden">
      {parts.children}
    </fieldset>
  );
}
