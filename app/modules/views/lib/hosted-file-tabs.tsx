import { EditorArea, EditorPane, EditorTabs } from "../../design-system/agent-page.tsx";
import { HostedFilePreview } from "./hosted-file-preview.tsx";
import type { ReactNode } from "react";

const TEXT = {
  edit: "Editar",
  preview: "Vista previa",
  tabs: "Ver el archivo",
  text: "Qué dice (Markdown)",
} as const;

interface HostedFileTabsProps {
  readonly text: string;
}

export function HostedFileTabs(props: HostedFileTabsProps): ReactNode {
  return (
    <EditorTabs edit={TEXT.edit} label={TEXT.tabs} preview={TEXT.preview}>
      <EditorPane tab="edit">
        <EditorArea label={TEXT.text} name="text" value={props.text} />
      </EditorPane>
      <EditorPane tab="preview">
        <HostedFilePreview />
      </EditorPane>
    </EditorTabs>
  );
}
