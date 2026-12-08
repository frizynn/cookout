import type { ReactNode } from "react";

interface PaneHeaderNoteParts {
  readonly note: string | null;
  readonly brief: string | null;
}

const NOTE = "max-w-full truncate text-xs text-muted-foreground md:@max-lg:hidden";

export function PaneHeaderNote(parts: PaneHeaderNoteParts): ReactNode {
  if (parts.note === null) {
    return null;
  }
  if (parts.brief === null) {
    return <p className={NOTE}>{parts.note}</p>;
  }
  return (
    <>
      <p className={`${NOTE} max-md:hidden`}>{parts.note}</p>
      <p className={`${NOTE} md:hidden`}>{parts.brief}</p>
    </>
  );
}
