import type { ReactNode } from "react";
import { TranscriptAuthor } from "./transcript-author.tsx";
import { TranscriptBody } from "./transcript-body.tsx";
import { TranscriptSigner } from "./transcript-signer.tsx";

const LOOKS = {
  agent: "whitespace-pre-wrap break-words text-[14px] leading-[1.55] text-foreground",
  note: "truncate text-center text-[12px] leading-[1.4] text-faint",
  person:
    "ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-[12px] bg-tint px-[12px] py-[8px] text-[14px] leading-[1.5] text-foreground",
  tool: "truncate font-mono text-[12.5px] leading-[1.5] text-muted-foreground before:mr-[8px] before:content-['>_']",
} as const;

const RICH = {
  agent: "message-text min-w-0 break-words text-[14px] leading-[1.6] text-foreground",
  note: LOOKS.note,
  person:
    "message-text ml-auto max-w-[85%] min-w-0 break-words rounded-[12px] bg-tint px-[12px] py-[8px] text-[14px] leading-[1.5] text-foreground",
  tool: LOOKS.tool,
} as const;

interface TranscriptFace {
  readonly face: string;
  readonly author: string;
  readonly first: boolean;
}

interface TranscriptLineParts {
  readonly role: keyof typeof LOOKS;
  readonly text: string;
  readonly label: string;
  readonly fresh?: boolean;
  readonly by?: TranscriptFace | null;
  readonly signer?: string | null;
  readonly children?: ReactNode;
}

function rowLook(fresh: boolean): string {
  const shape = "flex min-w-0 gap-[10px] px-[18px] py-[3px] max-md:px-[12px]";
  if (fresh) {
    return `${shape} motion-safe:animate-rise-in motion-reduce:animate-fade-in`;
  }
  return shape;
}

function faceOf(parts: TranscriptLineParts): TranscriptFace | null {
  if (parts.role !== "agent") {
    return null;
  }
  return parts.by ?? null;
}

export function TranscriptLine(parts: TranscriptLineParts): ReactNode {
  const by = faceOf(parts);
  return (
    <li aria-label={parts.label} className={rowLook(parts.fresh === true)} data-look={parts.role}>
      {by !== null && <TranscriptAuthor by={by} />}
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        {by !== null && by.first && <p className="text-[12.5px] font-semibold text-foreground">{by.author}</p>}
        <TranscriptSigner signer={parts.signer ?? null} />
        <TranscriptBody look={LOOKS[parts.role]} richLook={RICH[parts.role]} text={parts.text}>
          {parts.children}
        </TranscriptBody>
      </div>
    </li>
  );
}
