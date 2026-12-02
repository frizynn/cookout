import { identityList } from "../../board/index.ts";
import { isAdmin } from "./is-admin.ts";
import { useBoardStore } from "./use-board.ts";
import { useSyncExternalStore } from "react";

function useIsAdmin(me: string): boolean {
  const store = useBoardStore();
  const identities = useSyncExternalStore(store.subscribeShowing("identities"), () => identityList(store.snapshot()));
  return isAdmin({ identities, me });
}

export { useIsAdmin };
