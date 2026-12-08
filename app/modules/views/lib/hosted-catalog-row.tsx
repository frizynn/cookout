import { PanelButton, ToggleRow } from "../../design-system/agent-page.tsx";
import type { HostedSkill } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = { read: (name: string) => `Leer ${name}` } as const;
const EMPTY = {} as const;

interface HostedCatalogRowProps {
  readonly view: HostedView;
  readonly skill: HostedSkill;
  readonly on: boolean;
}

export function HostedCatalogRow(props: HostedCatalogRowProps): ReactNode {
  const { skill, view } = props;
  const { store } = view;
  const target = skill.slug;
  const title = skill.title || skill.slug;
  const handleTurn = useCallback(
    (slug: string, on: boolean) => {
      if (on) {
        store.change({ action: "skill-add", fields: EMPTY, target: slug });
        return;
      }
      store.change({ action: "skill-remove", fields: EMPTY, target: slug });
    },
    [store],
  );
  const handleRead = useCallback(() => {
    store.read("skill", target);
  }, [store, target]);
  return (
    <ToggleRow
      busy={view.state.busy}
      detail={skill.description ?? skill.slug}
      icon="book"
      on={props.on}
      onTurn={handleTurn}
      title={title}
      value={target}
    >
      <PanelButton iconOnly icon="eye" label={TEXT.read(title)} onClick={handleRead} tone="quiet" />
    </ToggleRow>
  );
}
