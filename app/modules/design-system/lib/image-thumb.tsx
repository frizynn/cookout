import type { ReactNode } from "react";

interface ImageThumbParts {
  readonly name: string;
  readonly url: string | null;
  readonly label: string;
  readonly open: string;
}

const TILE =
  "flex h-[96px] w-[128px] items-center justify-center rounded-[8px] border border-border bg-muted px-[8px] text-center text-[12px] leading-[1.3] text-faint";

export function ImageThumb(parts: ImageThumbParts): ReactNode {
  if (parts.url === null) {
    return (
      <span className={TILE} title={parts.name}>
        {parts.label}
      </span>
    );
  }
  return (
    <a
      aria-label={parts.open}
      className="block shrink-0 rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      href={parts.url}
      rel="noopener noreferrer"
      target="_blank"
      title={parts.name}
    >
      <img
        alt={parts.name}
        className="h-[96px] w-auto max-w-[200px] rounded-[8px] border border-border bg-muted object-cover"
        src={parts.url}
      />
    </a>
  );
}
