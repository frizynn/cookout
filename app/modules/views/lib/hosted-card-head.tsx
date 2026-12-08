import { PanelButton, ProfileHead } from "../../design-system/agent-page.tsx";
import type { HostedPage } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { StatusPill } from "../../design-system/layout.tsx";
import { ownerOf } from "./hosted-card-text.ts";
import { stateOf } from "./hosted-state.ts";
import { useCallback } from "react";
import { useHostedHead } from "./use-hosted-head.ts";

const TEXT = {
  delete: "Borrar el bot",
  deleteQuestion: (name: string) =>
    `¿Borrar ${name}? Deja de correr y sale de la lista; la Actividad de «Nuevo bot» lo puede traer de vuelta.`,
  owner: (who: string) => `De ${who}`,
  pause: "Pausar",
  resume: "Reanudar",
} as const;

const EMPTY = {} as const;

interface HostedCardHeadProps {
  readonly view: HostedView;
  readonly page: HostedPage;
}

export function HostedCardHead(props: HostedCardHeadProps): ReactNode {
  const { page, view } = props;
  const { store } = view;
  const { settings } = page;
  const state = stateOf(view);
  const edits = useHostedHead({ faces: (page.avatars ?? []).length, name: settings.name, view });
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
    <ProfileHead
      avatarEdit={edits.avatarEdit}
      face={view.face}
      name={settings.name}
      nameEdit={edits.nameEdit}
      nameField={edits.nameField}
      note={TEXT.owner(ownerOf(page))}
    >
      <StatusPill label={state.label} tone={state.tone} />
      <span className="flex-1" />
      {settings.paused && (
        <PanelButton
          disabled={view.state.busy}
          icon="play"
          label={TEXT.resume}
          onClick={handleResume}
          tone="secondary"
        />
      )}
      {!settings.paused && (
        <PanelButton
          disabled={view.state.busy}
          icon="pause"
          label={TEXT.pause}
          onClick={handlePause}
          tone="secondary"
        />
      )}
      <PanelButton iconOnly icon="trash" label={TEXT.delete} onClick={handleDelete} tone="danger" />
    </ProfileHead>
  );
}
