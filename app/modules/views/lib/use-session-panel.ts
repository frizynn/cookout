import type { Layout, SessionBeside, SessionPanelLayout, SessionPanelTab } from "../../layout/index.ts";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { Keymap } from "../../keymap/index.ts";
import type { SessionRoute } from "../../paths/index.ts";
import { sessionPanelWidths } from "../../layout/index.ts";
import { useBoardStore } from "./use-board.ts";

type FilesStore = ReturnType<typeof useBoardStore>["calls"]["hostSessionFiles"];

type SessionFilesState = ReturnType<FilesStore["snapshot"]>;

interface SessionPanelShown extends SessionPanelLayout {
  readonly place: { readonly host: string; readonly session: string };
  readonly files: SessionFilesState;
  readonly store: FilesStore;
  readonly beside: SessionBeside | null;
  readonly layout: Layout;
  readonly limits: typeof sessionPanelWidths;
}

interface SessionPanelOf {
  readonly route: SessionRoute;
  readonly layout: Layout;
  readonly keymap: Keymap;
}

function shower(layout: Layout, tab: SessionPanelTab): () => true {
  return () => {
    layout.showSessionTab(tab);
    return true;
  };
}

function useSessionKeys(layout: Layout, keymap: Keymap): void {
  useEffect(
    () =>
      keymap.bind({
        actions: {
          showSessionChanges: shower(layout, "changes"),
          showSessionFiles: shower(layout, "files"),
          showSessionTerminal: shower(layout, "terminal"),
          toggleSessionPanel: () => {
            layout.toggleSessionPanel();
            return true;
          },
        },
        scope: "everywhere",
      }),
    [keymap, layout],
  );
}

function useSessionPanel({ keymap, layout, route }: SessionPanelOf): SessionPanelShown {
  const board = useBoardStore();
  const store = board.calls.hostSessionFiles;
  const { host, session } = route;
  const place = useMemo(() => ({ host, session }), [host, session]);
  const panel = useSyncExternalStore(layout.subscribe, () => layout.snapshot().sessionPanel);
  const beside = useSyncExternalStore(layout.subscribe, () => layout.snapshot().sessionBeside);
  const files = useSyncExternalStore(store.subscribe, () => store.snapshot(place));
  useSessionKeys(layout, keymap);
  return { ...panel, beside, files, layout, limits: sessionPanelWidths, place, store };
}

export { type SessionFilesState, type SessionPanelShown, useSessionPanel };
