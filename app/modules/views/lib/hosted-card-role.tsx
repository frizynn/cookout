import { AgentSubhead, PanelButton, SettingsCard } from "../../design-system/agent-page.tsx";
import type { HostedPage } from "../../agent-sessions/hosted-agents.ts";
import { HostedSettingsForm } from "./hosted-settings-form.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = { close: "Cerrar", edit: "Editar", empty: "Sin instrucciones todavía.", heading: "Qué hace" } as const;

interface HostedCardRoleProps {
  readonly view: HostedView;
  readonly page: HostedPage;
}

function shownOf(description: string): string {
  if (description === "") {
    return TEXT.empty;
  }
  return description;
}

export function HostedCardRole(props: HostedCardRoleProps): ReactNode {
  const { page, view } = props;
  const { store } = view;
  const editing = view.state.drafting === "settings";
  const handleEdit = useCallback(() => {
    store.draft("settings");
  }, [store]);
  const handleClose = useCallback(() => {
    store.draft(null);
  }, [store]);
  return (
    <div className="flex flex-col gap-[6px]">
      <AgentSubhead title={TEXT.heading}>
        {!editing && <PanelButton icon="pencil" label={TEXT.edit} onClick={handleEdit} tone="quiet" />}
        {editing && <PanelButton icon="close" label={TEXT.close} onClick={handleClose} tone="quiet" />}
      </AgentSubhead>
      {!editing && (
        <SettingsCard title="">
          <p className="line-clamp-6 px-[10px] py-[8px] text-[13px] leading-[1.55] text-pretty whitespace-pre-line text-muted-foreground">
            {shownOf(page.settings.description)}
          </p>
        </SettingsCard>
      )}
      {editing && <HostedSettingsForm key={view.state.changed} page={page} view={view} />}
    </div>
  );
}
