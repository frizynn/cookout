import { AgentLinkButton, CodeView } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import type { SessionFilesState } from "./use-session-panel.ts";

const TEXT = {
  back: "← Files",
  clipped: "Shown in part: the file is long.",
  label: (path: string): string => `Text of ${path}`,
};

interface SessionFileTextProps {
  readonly file: NonNullable<SessionFilesState["file"]>;
  readonly onBack: () => void;
}

export function SessionFileText(props: SessionFileTextProps): ReactNode {
  const { file } = props;
  const handleBack = props.onBack;
  return (
    <>
      <div className="flex min-h-[36px] shrink-0 items-center gap-[8px] border-b px-[8px]">
        <AgentLinkButton onClick={handleBack}>{TEXT.back}</AgentLinkButton>
        <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-muted-foreground" title={file.path}>
          {file.path}
        </span>
      </div>
      {file.clipped === true && <p className="px-[10px] py-[4px] text-[12px] text-muted-foreground">{TEXT.clipped}</p>}
      <CodeView label={TEXT.label(file.path)} text={file.text} />
    </>
  );
}
