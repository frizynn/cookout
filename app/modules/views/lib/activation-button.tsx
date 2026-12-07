import { Button } from "../../design-system/controls.tsx";
import type { IdentityActions } from "../../composer/index.ts";
import { PanelRow } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

const TEXT = {
  deactivate: "Deactivate",
  deactivated: "Off. Reactivating lets it log in and post again",
  reactivate: "Reactivate",
  stopped: "Access",
  stops: "It can't log in or post until reactivated. Its messages stay",
} as const;

interface ActivationButtonProps {
  readonly actions: IdentityActions;
  readonly active: boolean;
  readonly pending: boolean;
}

export function ActivationButton(props: ActivationButtonProps): ReactNode {
  const { actions } = props;
  const state = useSyncExternalStore(actions.subscribe, actions.snapshot);
  const sending = state.action.status === "sending";
  const handleDeactivate = actions.ask.deactivate;
  const handleReactivate = actions.ask.reactivate;
  if (props.active) {
    return (
      <PanelRow detail={TEXT.stops} title={TEXT.deactivate} wraps>
        <Button disabled={sending || props.pending} onClick={handleDeactivate} tone="outlined-destructive">
          {TEXT.deactivate}
        </Button>
      </PanelRow>
    );
  }
  return (
    <PanelRow detail={TEXT.deactivated} title={TEXT.stopped} wraps>
      <Button disabled={sending} onClick={handleReactivate}>
        {TEXT.reactivate}
      </Button>
    </PanelRow>
  );
}
