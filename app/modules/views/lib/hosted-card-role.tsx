import { AgentLinkButton, AgentSubhead } from "../../design-system/agent-page.tsx";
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
    <>
      <AgentSubhead title={TEXT.heading}>
        {!editing && <AgentLinkButton onClick={handleEdit}>{TEXT.edit}</AgentLinkButton>}
        {editing && <AgentLinkButton onClick={handleClose}>{TEXT.close}</AgentLinkButton>}
      </AgentSubhead>
      {!editing && (
        <p className="truncate text-[13px] text-muted-foreground" title={page.settings.description}>
          {shownOf(page.settings.description)}
        </p>
      )}
      {editing && <HostedSettingsForm key={view.state.changed} page={page} view={view} />}
    </>
  );
}
