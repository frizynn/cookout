import type { AgentKeyView } from "../../logins/index.ts";
import type { AgentKeys } from "../../composer/index.ts";
import { Button } from "../../design-system/controls.tsx";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { keyDetail } from "./key-words.ts";
import { useCallback } from "react";

const TEXT = { revoke: "Revoke" } as const;

interface KeyRowProps {
  readonly agentKey: AgentKeyView;
  readonly keys: AgentKeys;
  readonly focused: boolean;
}

export function KeyRow(props: KeyRowProps): ReactNode {
  const { agentKey, keys } = props;
  const handleRevoke = useCallback(() => {
    keys.askRevoke(agentKey);
  }, [agentKey, keys]);
  return (
    <PanelRow detail={keyDetail(agentKey)} group={agentKey.name} title={agentKey.name} wraps>
      <Button focused={props.focused} onClick={handleRevoke}>
        {TEXT.revoke}
      </Button>
    </PanelRow>
  );
}
