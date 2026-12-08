import type { ReactNode } from "react";

interface GalleryGroupParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function GalleryGroup(parts: GalleryGroupParts): ReactNode {
  return (
    <section aria-label={parts.label}>
      <h3 className="text-[12px] font-medium text-muted-foreground">{parts.label}</h3>
      <div className="mt-[6px] flex flex-wrap gap-[8px]">{parts.children}</div>
    </section>
  );
}
