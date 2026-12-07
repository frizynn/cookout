import { HeaderPopover } from "../../design-system/layout.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { SessionBesideList } from "./session-beside-list.tsx";
import type { SessionRoute } from "../../paths/index.ts";

const TEXT = { label: "Split with another session" } as const;

interface SessionBesidePickerProps {
  readonly route: SessionRoute;
  readonly layout: Layout;
}

export function SessionBesidePicker(props: SessionBesidePickerProps): ReactNode {
  return (
    <HeaderPopover icon="columns" label={TEXT.label}>
      <SessionBesideList layout={props.layout} route={props.route} />
    </HeaderPopover>
  );
}
