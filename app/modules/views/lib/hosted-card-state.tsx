import { AgentFact } from "../../design-system/agent-page.tsx";
import type { HostedSettings } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  active: "Activo",
  delete: "Borrar este bot",
  deleteQuestion: (name: string) =>
    `¿Borrar ${name}? Deja de correr y sale de la lista; la Actividad de «Nuevo bot» lo puede traer de vuelta.`,
  pause: "Pausar",
  paused: "Pausado",
  resume: "Reanudar",
  state: "Estado",
} as const;

const EMPTY = {} as const;

function stateLine(paused: boolean): string {
  if (paused) {
    return TEXT.paused;
  }
  return TEXT.active;
}

interface HostedCardStateProps {
  readonly view: HostedView;
  readonly settings: HostedSettings;
}

export function HostedCardState(props: HostedCardStateProps): ReactNode {
  const { settings, view } = props;
  const { store } = view;
  const handlePause = useCallback(() => {
    store.change({ action: "pause", fields: EMPTY });
  }, [store]);
  const handleResume = useCallback(() => {
    store.change({ action: "resume", fields: EMPTY });
  }, [store]);
  const handleDelete = useCallback(() => {
    store.confirm({ change: { action: "delete", fields: EMPTY }, question: TEXT.deleteQuestion(settings.name) });
  }, [settings.name, store]);
  return (
    <AgentFact label={TEXT.state}>
      <span className="min-w-0 flex-1 truncate">{stateLine(settings.paused)}</span>
      {settings.paused && <IconActionButton icon="resume" label={TEXT.resume} onClick={handleResume} />}
      {!settings.paused && <IconActionButton icon="pause" label={TEXT.pause} onClick={handlePause} />}
      <IconActionButton icon="delete" label={TEXT.delete} onClick={handleDelete} />
    </AgentFact>
  );
}
