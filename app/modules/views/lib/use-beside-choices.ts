import { useMemo, useSyncExternalStore } from "react";
import type { SessionRoute } from "../../paths/index.ts";
import { useBoardStore } from "./use-board.ts";

interface BesideChoice {
  readonly host: string;
  readonly session: string;
  readonly name: string;
  readonly detail: string;
}

const SEPARATOR = " · ";

function useBesideChoices(route: SessionRoute): readonly BesideChoice[] {
  const board = useBoardStore();
  const sessions = useSyncExternalStore(board.subscribeShowing("hostSessions"), () => board.snapshot().hostSessions);
  return useMemo(
    () =>
      sessions
        .filter((each) => typeof each.kind !== "string" && !(each.host === route.host && each.id === route.session))
        .map((each) => ({
          detail: [each.state, each.folder ?? ""].filter((part) => part !== "").join(SEPARATOR),
          host: each.host,
          name: each.name,
          session: each.id,
        })),
    [route.host, route.session, sessions],
  );
}

export { type BesideChoice, useBesideChoices };
