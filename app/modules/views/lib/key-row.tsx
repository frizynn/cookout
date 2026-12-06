import type { AgentKeyView } from "../../logins/index.ts";
import type { AgentKeys } from "../../composer/index.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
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
      <IconActionButton focused={props.focused} icon="revoke" label={TEXT.revoke} onClick={handleRevoke} />
    </PanelRow>
  );
}
