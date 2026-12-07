import { HeaderPopover } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionOpen } from "./session-open.tsx";
import { SessionRegister } from "./session-register.tsx";

const TEXT = { label: "Session actions" } as const;

const NONE = 0;

function unlinked(view: HostSessionView): boolean {
  return view.listed !== null && typeof view.listed.agent !== "string";
}

function opens(view: HostSessionView): boolean {
  return (view.chat.templates ?? []).length > NONE;
}

interface SessionMoreProps {
  readonly view: HostSessionView;
}

export function SessionMore(props: SessionMoreProps): ReactNode {
  const { view } = props;
  const linkable = unlinked(view);
  if (!linkable && !opens(view)) {
    return null;
  }
  return (
    <HeaderPopover label={TEXT.label}>
      {linkable && <SessionRegister view={view} />}
      <SessionOpen view={view} />
    </HeaderPopover>
  );
}
