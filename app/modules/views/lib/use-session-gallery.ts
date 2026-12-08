import { useEffect, useSyncExternalStore } from "react";
import { useBoardStore } from "./use-board.ts";

interface GalleryOf {
  readonly place: { readonly host: string; readonly session: string };
  readonly seen: number;
}

type ImagesStore = ReturnType<typeof useBoardStore>["calls"]["hostSessionImages"];

function useSessionGallery({ place, seen }: GalleryOf): ReturnType<ImagesStore["gallery"]> {
  const store = useBoardStore().calls.hostSessionImages;
  const { host, session } = place;
  const shown = useSyncExternalStore(store.subscribe, () => store.gallery({ host, session }));
  useEffect(() => {
    store.loadGallery({ place: { host, session }, seen });
  }, [store, host, session, seen]);
  return shown;
}

export { useSessionGallery };
