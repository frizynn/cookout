import type { HostSessionPrompt } from "../../agent-sessions/host-session-asks.ts";
import { MarkdownText } from "./markdown-text.tsx";
import { PromptDetail } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { useMemo } from "react";

const NO_MENTIONS: readonly never[] = [];

interface SessionPromptDetailProps {
  readonly prompt: HostSessionPrompt;
  readonly me: string;
}

export function SessionPromptDetail(props: SessionPromptDetailProps): ReactNode {
  const { prompt } = props;
  const detail = prompt.detail ?? "";
  const message = useMemo(() => ({ mentions: NO_MENTIONS, text: detail }), [detail]);
  if (detail === "") {
    return null;
  }
  if (prompt.kind === "plan") {
    return (
      <PromptDetail mono={false}>
        <MarkdownText me={props.me} message={message} />
      </PromptDetail>
    );
  }
  return <PromptDetail mono>{detail}</PromptDetail>;
}
