import { HeaderPopover } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionRegister } from "./session-register.tsx";

const TEXT = { label: "Session actions" } as const;

function unlinked(view: HostSessionView): boolean {
  return view.listed !== null && typeof view.listed.agent !== "string";
}

interface SessionMoreProps {
  readonly view: HostSessionView;
}

export function SessionMore(props: SessionMoreProps): ReactNode {
  const { view } = props;
  if (!unlinked(view)) {
    return null;
  }
  return (
    <HeaderPopover label={TEXT.label}>
      <SessionRegister view={view} />
    </HeaderPopover>
  );
}
