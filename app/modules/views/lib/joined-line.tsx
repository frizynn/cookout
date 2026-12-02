import { DateText, Muted } from "../../design-system/content.tsx";
import type { ReactNode } from "react";

const TEXT = { joined: "Joined " } as const;

interface JoinedLineProps {
  readonly time: string;
}

export function JoinedLine(props: JoinedLineProps): ReactNode {
  return (
    <Muted>
      {TEXT.joined}
      <DateText time={props.time} />
    </Muted>
  );
}
