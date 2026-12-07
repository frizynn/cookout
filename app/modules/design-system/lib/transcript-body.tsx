import type { ReactNode } from "react";

interface TranscriptBodyParts {
  readonly text: string;
  readonly look: string;
  readonly richLook: string;
  readonly children?: ReactNode;
}

export function TranscriptBody(parts: TranscriptBodyParts): ReactNode {
  const rich = parts.children ?? null;
  if (rich !== null) {
    return <div className={parts.richLook}>{rich}</div>;
  }
  return (
    <p className={parts.look} title={parts.text}>
      {parts.text}
    </p>
  );
}
