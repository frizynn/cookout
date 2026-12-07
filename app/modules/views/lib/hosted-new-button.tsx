import { AgentLinkButton, AgentSubhead } from "../../design-system/agent-page.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = { close: "Cerrar" } as const;

interface HostedNewButtonProps {
  readonly view: HostedView;
  readonly form: "file" | "skill";
  readonly label: string;
}

export function HostedNewButton(props: HostedNewButtonProps): ReactNode {
  const { form, view } = props;
  const { store } = view;
  const open = view.state.drafting === form;
  const handleOpen = useCallback(() => {
    store.draft(form);
  }, [form, store]);
  const handleClose = useCallback(() => {
    store.draft(null);
  }, [store]);
  return (
    <AgentSubhead title="">
      {!open && <AgentLinkButton onClick={handleOpen}>{`+ ${props.label}`}</AgentLinkButton>}
      {open && <AgentLinkButton onClick={handleClose}>{TEXT.close}</AgentLinkButton>}
    </AgentSubhead>
  );
}
