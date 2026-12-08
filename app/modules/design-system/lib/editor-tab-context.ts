import { createContext, useContext } from "react";

type EditorTab = "edit" | "preview";

const EditorTabShown = createContext<EditorTab>("edit");

function useEditorTab(): EditorTab {
  return useContext(EditorTabShown);
}

export { type EditorTab, EditorTabShown, useEditorTab };
