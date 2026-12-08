import { AgentSubhead, EmptyState, PanelButton, SettingsCard } from "../../design-system/agent-page.tsx";
import type { HostedMemory } from "../../agent-sessions/hosted-agents.ts";
import { HostedMemoryRow } from "./hosted-memory-row.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { fileDetail } from "./hosted-memory-text.ts";
import { useCallback } from "react";

const TEXT = {
  add: "Nuevo archivo",
  emptyText: "Lo que el bot anota para la próxima corrida aparece acá. También podés escribirle vos.",
  emptyTitle: "Sin archivos todavía",
  mine: (count: number) => `Sus archivos · ${String(count)}`,
} as const;
const NONE = 0;

interface HostedMemoryMineProps {
  readonly view: HostedView;
  readonly memory: HostedMemory;
}

export function HostedMemoryMine(props: HostedMemoryMineProps): ReactNode {
  const { memory, view } = props;
  const { store } = view;
  const handleNew = useCallback(() => {
    store.draft("file");
  }, [store]);
  return (
    <div className="flex flex-col gap-[6px]">
      <AgentSubhead title={TEXT.mine(memory.files.length)}>
        <PanelButton icon="plus" label={TEXT.add} onClick={handleNew} tone="secondary" />
      </AgentSubhead>
      {memory.files.length === NONE && <EmptyState icon="file" text={TEXT.emptyText} title={TEXT.emptyTitle} />}
      {memory.files.length > NONE && (
        <SettingsCard title="">
          {memory.files.map((file) => (
            <HostedMemoryRow
              detail={fileDetail({ file, zone: view.zone })}
              key={file.name}
              name={file.name}
              own
              shared={file.shared}
              title={file.title || file.name}
              view={view}
            />
          ))}
        </SettingsCard>
      )}
    </div>
  );
}
