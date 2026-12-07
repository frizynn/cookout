import { HostedMemoryLists } from "./hosted-memory-lists.tsx";
import { HostedMissing } from "./hosted-missing.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { what: "la memoria" } as const;

interface HostedMemoryViewProps {
  readonly view: HostedView;
}

export function HostedMemoryView(props: HostedMemoryViewProps): ReactNode {
  const { view } = props;
  const { memory } = view;
  return (
    <>
      {view.state.loaded && memory === null && <HostedMissing what={TEXT.what} />}
      {memory !== null && <HostedMemoryLists memory={memory} view={view} />}
    </>
  );
}
