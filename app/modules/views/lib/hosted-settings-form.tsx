import { FaceChoices, FormArea, FormLine, FormSelect, FormToggle, OpenForm } from "../../design-system/layout.tsx";
import { useCallback, useMemo } from "react";
import { HostedModeSelect } from "./hosted-mode-select.tsx";
import type { HostedPage } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = {
  avatar: "Foto",
  create: "Crear el bot",
  description: "Qué hace (su rol, las instrucciones que sigue)",
  handle: "Identificador: minúsculas, números y guiones, como radar-ventas",
  label: "Ajustes del bot",
  name: "Nombre",
  newLabel: "Nuevo bot",
  replies: "Dónde contesta",
  save: "Guardar",
  team: "Bot del equipo",
  teamHint: "Lo ve todo el tablero y cualquiera le puede hablar, no sólo vos y los admins.",
} as const;

const DESCRIPTION_ROWS = 5;
const NONE = 0;

interface HostedSettingsFormProps {
  readonly view: HostedView;
  readonly page: HostedPage;
}

function labelOf(maker: boolean): string {
  if (maker) {
    return TEXT.newLabel;
  }
  return TEXT.label;
}

function submitOf(maker: boolean): string {
  if (maker) {
    return TEXT.create;
  }
  return TEXT.save;
}

export function HostedSettingsForm(props: HostedSettingsFormProps): ReactNode {
  const { page, view } = props;
  const { maker, store } = view;
  const { settings } = page;
  const faces = useMemo(() => (page.avatars ?? []).map((avatar) => avatar.name), [page.avatars]);
  const handleSubmit = useCallback(
    (fields: Readonly<Record<string, string>>) => {
      if (maker) {
        store.change({ action: "create", fields });
        return;
      }
      store.change({ action: "edit", fields });
    },
    [maker, store],
  );
  return (
    <OpenForm busy={view.state.busy} label={labelOf(maker)} onSubmit={handleSubmit} submit={submitOf(maker)}>
      {maker && <FormLine label={TEXT.handle} name="id" required value="" />}
      <FormLine label={TEXT.name} name="name" required value={settings.name} />
      <FormArea label={TEXT.description} name="description" rows={DESCRIPTION_ROWS} value={settings.description} />
      {faces.length > NONE && (
        <FaceChoices faces={faces} label={TEXT.avatar} name="avatar" value={settings.avatar ?? ""} />
      )}
      <FormSelect choices={settings.replyChoices} label={TEXT.replies} name="replies" value={settings.replies} />
      <HostedModeSelect settings={settings} />
      <FormToggle hint={TEXT.teamHint} label={TEXT.team} name="team" on={settings.team} />
    </OpenForm>
  );
}
