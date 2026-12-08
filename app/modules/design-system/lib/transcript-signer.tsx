import type { ReactNode } from "react";

interface TranscriptSignerParts {
  readonly signer?: string | null;
}

export function TranscriptSigner(parts: TranscriptSignerParts): ReactNode {
  const signer = parts.signer ?? null;
  if (signer === null) {
    return null;
  }
  return <p className="ml-auto max-w-[85%] truncate px-[4px] text-[11.5px] text-muted-foreground">{signer}</p>;
}
