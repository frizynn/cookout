import { useCallback, useRef } from "react";
import type { ReactNode } from "react";

interface TranscriptGalleryParts {
  readonly label: string;
  readonly open: boolean;
  readonly onToggle: (open: boolean) => void;
  readonly children: ReactNode;
}

export function TranscriptGallery(parts: TranscriptGalleryParts): ReactNode {
  const { onToggle } = parts;
  const fold = useRef<HTMLDetailsElement>(null);
  const handleToggle = useCallback(() => {
    if (fold.current !== null) {
      onToggle(fold.current.open);
    }
  }, [onToggle]);
  return (
    <li className="px-[18px] pt-[12px] pb-[6px] max-md:px-[12px]">
      <details
        className="rounded-[10px] border border-border bg-card px-[12px] py-[8px]"
        data-gallery=""
        onToggle={handleToggle}
        open={parts.open}
        ref={fold}
      >
        <summary className="cursor-pointer text-[13px] font-semibold text-foreground">{parts.label}</summary>
        {parts.open && <div className="flex flex-col gap-[10px] pt-[8px] pb-[4px]">{parts.children}</div>}
      </details>
    </li>
  );
}
