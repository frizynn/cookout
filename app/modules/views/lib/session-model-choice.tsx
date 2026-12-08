import { FootMenuItem } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

interface Model {
  readonly alias: string;
  readonly label: string;
  readonly detail: string;
}

interface SessionModelChoiceProps {
  readonly model: Model;
  readonly current: string;
  readonly view: HostSessionView;
}

export function SessionModelChoice(props: SessionModelChoiceProps): ReactNode {
  const { model, view } = props;
  const handlePick = useCallback(() => {
    view.store.send(`/model ${model.alias}`, view.working, []);
  }, [model.alias, view.store, view.working]);
  return (
    <FootMenuItem
      current={props.current.startsWith(model.label)}
      detail={model.detail}
      label={model.label}
      onPick={handlePick}
    />
  );
}
