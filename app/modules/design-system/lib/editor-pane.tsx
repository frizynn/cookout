import type { EditorTab } from "./editor-tab-context.ts";
import type { ReactNode } from "react";
import { useEditorTab } from "./editor-tab-context.ts";

interface EditorPaneParts {
  readonly tab: EditorTab;
  readonly children: ReactNode;
}

export function EditorPane(parts: EditorPaneParts): ReactNode {
  const shown = useEditorTab();
  return (
    <div className="flex min-h-0 flex-col" hidden={shown !== parts.tab} role="tabpanel">
      {parts.children}
    </div>
  );
}
