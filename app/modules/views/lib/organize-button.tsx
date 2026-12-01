import { useCallback, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { SmallIcon } from "./small-icon.tsx";
import { useBoardStore } from "./use-board.ts";

const TEXT = { done: "Done", organize: "Organize channels" } as const;

export function OrganizeButton(): ReactNode {
  const store = useBoardStore().calls.channelLayout;
  const { organizing } = useSyncExternalStore(store.subscribe, store.snapshot);
  const handleToggle = useCallback(() => {
    store.setOrganizing(!store.snapshot().organizing);
  }, [store]);
  if (organizing) {
    return (
      <button
        aria-pressed
        className="mr-1 ml-auto rounded px-1.5 text-[11px] font-semibold text-link hover:bg-hover max-md:min-h-9 max-md:px-2.5 max-md:text-[13px]"
        onClick={handleToggle}
        type="button"
      >
        {TEXT.done}
      </button>
    );
  }
  return (
    <button
      aria-label={TEXT.organize}
      aria-pressed={false}
      className="mr-1 ml-auto flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-hover hover:text-foreground max-md:h-9 max-md:w-9"
      onClick={handleToggle}
      title={TEXT.organize}
      type="button"
    >
      <SmallIcon shape="folder" />
    </button>
  );
}
