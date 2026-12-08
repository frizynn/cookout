import type { HostedMemory } from "../../agent-sessions/hosted-agents.ts";
import { HostedMemoryCommon } from "./hosted-memory-common.tsx";
import { HostedMemoryMine } from "./hosted-memory-mine.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const NONE = 0;

interface HostedMemoryListsProps {
  readonly view: HostedView;
  readonly memory: HostedMemory;
}

export function HostedMemoryLists(props: HostedMemoryListsProps): ReactNode {
  const { memory, view } = props;
  return (
    <div className="flex flex-col gap-[16px]">
      <HostedMemoryMine memory={memory} view={view} />
      {memory.common.length > NONE && <HostedMemoryCommon memory={memory} view={view} />}
    </div>
  );
}
