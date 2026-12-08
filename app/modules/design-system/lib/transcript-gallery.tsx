import type { ReactNode } from "react";

interface TranscriptGalleryParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function TranscriptGallery(parts: TranscriptGalleryParts): ReactNode {
  return (
    <li className="px-[18px] pt-[12px] pb-[6px] max-md:px-[12px]">
      <details className="rounded-[10px] border border-border bg-card px-[12px] py-[8px]" data-gallery="">
        <summary className="cursor-pointer text-[13px] font-semibold text-foreground">{parts.label}</summary>
        <div className="flex flex-col gap-[10px] pt-[8px] pb-[4px]">{parts.children}</div>
      </details>
    </li>
  );
}
