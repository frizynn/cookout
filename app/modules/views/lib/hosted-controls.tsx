import { ActionRow, PanelGroup } from "../../design-system/layout.tsx";
import type { HostedSettings } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  delete: "Delete this bot",
  deleteDetail: "It stops and leaves the list. New bot's Activity keeps the deletion, to undo.",
  deleteQuestion: (name: string) =>
    `Delete ${name}? It stops and leaves the list; New bot's Activity can bring it back.`,
  label: "Owner and state",
  noOwner: "No owner on this board: the team and the admins look after it.",
  owner: "Owner",
  pause: "Pause",
  paused: "Paused: it runs no task and answers no one until resumed.",
  resume: "Resume",
  running: "Running: its tasks run on schedule and it answers where it's set to.",
  state: "State",
} as const;

const EMPTY = {} as const;

interface HostedControlsProps {
  readonly view: HostedView;
  readonly settings: HostedSettings;
}

function detailOf(paused: boolean): string {
  if (paused) {
    return TEXT.paused;
  }
  return TEXT.running;
}

function ownerOf(settings: HostedSettings): string {
  if (typeof settings.owner === "string") {
    return settings.owner;
  }
  return TEXT.noOwner;
}

export function HostedControls(props: HostedControlsProps): ReactNode {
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
    <PanelGroup label={TEXT.label}>
      <ActionRow detail={ownerOf(settings)} title={TEXT.owner} />
      <ActionRow detail={detailOf(settings.paused)} title={TEXT.state}>
        {settings.paused && <IconActionButton icon="resume" label={TEXT.resume} onClick={handleResume} />}
        {!settings.paused && <IconActionButton icon="pause" label={TEXT.pause} onClick={handlePause} />}
      </ActionRow>
      <ActionRow detail={TEXT.deleteDetail} title={TEXT.delete}>
        <IconActionButton icon="delete" label={TEXT.delete} onClick={handleDelete} />
      </ActionRow>
    </PanelGroup>
  );
}
