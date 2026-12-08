import { HostedFileEditor } from "./hosted-file-editor.tsx";
import { HostedMemoryLists } from "./hosted-memory-lists.tsx";
import { HostedMissing } from "./hosted-missing.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { what: "la memoria" } as const;

interface HostedMemoryViewProps {
  readonly view: HostedView;
}

function editorKey(view: HostedView): string {
  const { changed, file } = view.state;
  if (file === null) {
    return String(changed);
  }
  return `${String(changed)}-${file.name}-${file.version}`;
}

function editing(view: HostedView): boolean {
  const { drafting, file } = view.state;
  if (drafting === "file") {
    return true;
  }
  if (file === null) {
    return false;
  }
  return file.of === "memory";
}

export function HostedMemoryView(props: HostedMemoryViewProps): ReactNode {
  const { view } = props;
  const { memory } = view;
  if (editing(view)) {
    return <HostedFileEditor key={editorKey(view)} view={view} />;
  }
  return (
    <>
      {view.state.loaded && memory === null && <HostedMissing what={TEXT.what} />}
      {memory !== null && <HostedMemoryLists memory={memory} view={view} />}
    </>
  );
}
