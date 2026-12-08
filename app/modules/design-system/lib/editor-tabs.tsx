import type { EditorTab } from "./editor-tab-context.ts";
import { EditorTabButton } from "./editor-tab-button.tsx";
import { EditorTabShown } from "./editor-tab-context.ts";
import type { ReactNode } from "react";
import { useState } from "react";

interface EditorTabsParts {
  readonly label: string;
  readonly edit: string;
  readonly preview: string;
  readonly children: ReactNode;
}

export function EditorTabs(parts: EditorTabsParts): ReactNode {
  const [tab, setTab] = useState<EditorTab>("edit");
  return (
    <EditorTabShown value={tab}>
      <div aria-label={parts.label} className="flex rounded-[9px] bg-tint p-[3px]" role="tablist">
        <EditorTabButton label={parts.edit} onShow={setTab} shown={tab === "edit"} tab="edit" />
        <EditorTabButton label={parts.preview} onShow={setTab} shown={tab === "preview"} tab="preview" />
      </div>
      {parts.children}
    </EditorTabShown>
  );
}
