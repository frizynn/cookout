import type { ReactNode } from "react";

interface TranscriptImagesParts {
  readonly children: ReactNode;
}

export function TranscriptImages(parts: TranscriptImagesParts): ReactNode {
  return <li className="flex min-w-0 flex-col px-[18px] py-[1px] pl-[40px] max-md:px-[12px]">{parts.children}</li>;
}
