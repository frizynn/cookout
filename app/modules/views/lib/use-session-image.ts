import { useEffect, useSyncExternalStore } from "react";
import { useBoardStore } from "./use-board.ts";

type ImagesStore = ReturnType<typeof useBoardStore>["calls"]["hostSessionImages"];

interface ImageAt {
  readonly place: { readonly host: string; readonly session: string };
  readonly ref: string;
}

function useSessionImage(at: ImageAt): ReturnType<ImagesStore["image"]> {
  const store = useBoardStore().calls.hostSessionImages;
  const { place, ref } = at;
  const { host, session } = place;
  const shown = useSyncExternalStore(store.subscribe, () => store.image({ place: { host, session }, ref }));
  useEffect(() => {
    store.load({ place: { host, session }, ref });
    return (): void => {
      store.release({ place: { host, session }, ref });
    };
  }, [store, host, session, ref]);
  return shown;
}

export { useSessionImage };
