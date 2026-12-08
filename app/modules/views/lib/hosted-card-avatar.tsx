import { FaceChoices, OpenForm } from "../../design-system/layout.tsx";
import { useCallback, useMemo } from "react";
import type { HostedPage } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { PanelButton } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";

const TEXT = { close: "Cerrar", label: "Foto del bot", pick: "Elegí su foto", save: "Guardar" } as const;

interface HostedCardAvatarProps {
  readonly view: HostedView;
  readonly page: HostedPage;
}

export function HostedCardAvatar(props: HostedCardAvatarProps): ReactNode {
  const { page, view } = props;
  const { store } = view;
  const faces = useMemo(() => (page.avatars ?? []).map((avatar) => avatar.name), [page.avatars]);
  const current = page.settings.avatar ?? "";
  const handleSubmit = useCallback(
    (fields: Readonly<Record<string, string>>) => {
      const picked = fields["avatar"] ?? "";
      if (picked === "" || picked === current) {
        store.draft(null);
        return;
      }
      store.change({ action: "edit", fields: { avatar: picked } });
    },
    [current, store],
  );
  const handleClose = useCallback(() => {
    store.draft(null);
  }, [store]);
  return (
    <div className="flex flex-col gap-[6px]">
      <span className="self-end">
        <PanelButton icon="close" label={TEXT.close} onClick={handleClose} tone="quiet" />
      </span>
      <OpenForm busy={view.state.busy} label={TEXT.label} onSubmit={handleSubmit} submit={TEXT.save}>
        <FaceChoices faces={faces} label={TEXT.pick} name="avatar" value={current} />
      </OpenForm>
    </div>
  );
}
