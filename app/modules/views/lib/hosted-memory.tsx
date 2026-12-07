import { HostedMemoryLists } from "./hosted-memory-lists.tsx";
import { HostedMissing } from "./hosted-missing.tsx";
import { HostedNotices } from "./hosted-notices.tsx";
import type { HostedView } from "./use-hosted.ts";
import { Page } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";

const TEXT = { label: "Memory", what: "memory" } as const;

interface HostedMemoryViewProps {
  readonly view: HostedView;
}

export function HostedMemoryView(props: HostedMemoryViewProps): ReactNode {
  const { view } = props;
  const { memory } = view;
  return (
    <Page label={TEXT.label}>
      <HostedNotices view={view} />
      {view.state.loaded && memory === null && <HostedMissing what={TEXT.what} />}
      {memory !== null && <HostedMemoryLists memory={memory} view={view} />}
    </Page>
  );
}
