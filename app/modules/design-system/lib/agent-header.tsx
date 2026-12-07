import { CharacterImage } from "./character-image.tsx";
import type { ReactNode } from "react";

interface AgentHeaderParts {
  readonly face: string;
  readonly name: string;
  readonly children: ReactNode;
}

export function AgentHeader(parts: AgentHeaderParts): ReactNode {
  return (
    <header className="flex min-h-[56px] shrink-0 items-center gap-[10px] border-b px-[16px] py-[8px] max-md:gap-[8px] max-md:pr-14 max-md:pl-12">
      <CharacterImage
        agent
        frame="h-[28px] w-[28px] shrink-0 rounded-[8px] object-cover"
        seed={parts.face}
        testId="character"
      />
      <h1 className="min-w-0 truncate text-[15px] font-semibold" tabIndex={-1}>
        {parts.name}
      </h1>
      {parts.children}
    </header>
  );
}
