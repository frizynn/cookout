import { Alert, Muted } from "../../design-system/content.tsx";
import type { AgentKeys } from "../../composer/index.ts";
import { KeyRow } from "./key-row.tsx";
import type { ReactNode } from "react";
import { listingAlert } from "./key-words.ts";
import { useSyncExternalStore } from "react";

const NONE = 0;
const TEXT = { none: "No keys yet." } as const;

interface KeyListProps {
  readonly keys: AgentKeys;
}

export function KeyList(props: KeyListProps): ReactNode {
  const { keys } = props;
  const state = useSyncExternalStore(keys.subscribe, keys.snapshot);
  const failed = listingAlert(state);
  return (
    <>
      {(state.keys ?? []).map((key) => (
        <KeyRow agentKey={key} focused={state.forgotten === key.name} key={key.id} keys={keys} />
      ))}
      {state.keys !== null && state.keys.length === NONE && <Muted>{TEXT.none}</Muted>}
      {failed !== null && <Alert>{failed}</Alert>}
    </>
  );
}
