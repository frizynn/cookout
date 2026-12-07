import type { SessionBeside as Beside, Layout } from "../../layout/index.ts";
import { BesideColumn } from "../../design-system/agent-page.tsx";
import type { ReactNode } from "react";
import { SessionActions } from "./session-actions.tsx";
import { SessionBesideHead } from "./session-beside-head.tsx";
import { SessionChat } from "./session-chat.tsx";
import { besideWidths } from "../../layout/index.ts";
import { hrefOf } from "../../paths/index.ts";
import { useBesideSession } from "./use-host-session.ts";
import { useMemo } from "react";

const TEXT = { label: "Session beside", resize: "Resize the session beside" } as const;

interface SessionBesideProps {
  readonly layout: Layout;
  readonly beside: Beside;
}

export function SessionBeside(props: SessionBesideProps): ReactNode {
  const { beside, layout } = props;
  const route = useMemo(
    () => ({ host: beside.host, name: "session" as const, session: beside.session, tab: "chat" as const }),
    [beside.host, beside.session],
  );
  const view = useBesideSession(route);
  const edge = useMemo(
    () => ({
      ...besideWidths,
      label: TEXT.resize,
      onClose: layout.closeBeside,
      onResize: layout.resizeBeside,
      side: "left" as const,
      width: beside.width,
    }),
    [beside.width, layout],
  );
  const handleClose = layout.closeBeside;
  return (
    <BesideColumn edge={edge} label={TEXT.label}>
      <SessionBesideHead href={hrefOf(route)} note={view.note} onClose={handleClose} title={view.title} />
      <SessionChat view={view} />
      {view.chat.refusal === null && <SessionActions view={view} />}
    </BesideColumn>
  );
}
