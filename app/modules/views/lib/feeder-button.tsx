import { Button } from "../../design-system/controls.tsx";
import type { Identity } from "../../sdk/index.ts";
import type { IdentityActions } from "../../composer/index.ts";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = {
  agent: "Reads and answers mentions. A feeder only posts, like a notifier",
  feed: "Make feeder",
  feeder: "Only posts: nobody can mention it, and nothing wakes it",
  title: "Feeder",
  unfeed: "Make agent again",
} as const;

interface FeederButtonProps {
  readonly actions: IdentityActions;
  readonly agent: Identity;
}

function fed(agent: Identity): boolean {
  return agent.kind === "agent" && agent.feeder === true;
}

function askOf({ actions, agent }: FeederButtonProps): () => void {
  if (fed(agent)) {
    return actions.ask.unfeed;
  }
  return actions.ask.feed;
}

function detailOf(agent: Identity): string {
  if (fed(agent)) {
    return TEXT.feeder;
  }
  return TEXT.agent;
}

function labelOf(agent: Identity): string {
  if (fed(agent)) {
    return TEXT.unfeed;
  }
  return TEXT.feed;
}

export function FeederButton(props: FeederButtonProps): ReactNode {
  const { actions, agent } = props;
  const state = useSyncExternalStore(actions.subscribe, actions.snapshot);
  const handleAsk = askOf(props);
  return (
    <PanelRow detail={detailOf(agent)} title={TEXT.title} wraps>
      <Button disabled={state.action.status === "sending"} onClick={handleAsk}>
        {labelOf(agent)}
      </Button>
    </PanelRow>
  );
}
