import type { HostedMemory } from "../../agent-sessions/hosted-agents.ts";
import { HostedMemoryRow } from "./hosted-memory-row.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { SettingsCard } from "../../design-system/agent-page.tsx";
import { commonDetail } from "./hosted-memory-text.ts";

const TEXT = { common: "From other bots" } as const;

interface HostedMemoryCommonProps {
  readonly view: HostedView;
  readonly memory: HostedMemory;
}

export function HostedMemoryCommon(props: HostedMemoryCommonProps): ReactNode {
  const { memory, view } = props;
  return (
    <SettingsCard count={memory.common.length} title={TEXT.common}>
      {memory.common.map((file) => (
        <HostedMemoryRow
          detail={commonDetail({ from: file.from, name: file.name })}
          key={`${file.from}/${file.name}`}
          name={file.name}
          own={false}
          shared
          title={file.title || file.name}
          view={view}
        />
      ))}
    </SettingsCard>
  );
}
