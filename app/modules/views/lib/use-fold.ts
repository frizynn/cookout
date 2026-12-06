import { useCallback, useContext, useState } from "react";
import { AnnounceContext } from "./announcer.ts";
import { LinkedMessage } from "./linked-message.ts";
import type { Message } from "../../sdk/index.ts";

const TEXT = { expanded: "Expanded" } as const;

interface Folding {
  readonly me: string;
  readonly message: Message;
  readonly opened: boolean;
}

interface Fold {
  readonly foldable: boolean;
  readonly unfold: () => void;
}

function shownAtOnce(folding: Folding, linked: boolean): boolean {
  return folding.opened || linked || folding.message.author.name === folding.me;
}

function useFold(folding: Folding): Fold {
  const announce = useContext(AnnounceContext);
  const linked = useContext(LinkedMessage) === folding.message.id;
  const [unfolded, setUnfolded] = useState(false);
  const shown = shownAtOnce(folding, linked);
  if (shown && !unfolded) {
    setUnfolded(true);
  }
  const unfold = useCallback(() => {
    setUnfolded(true);
    announce(TEXT.expanded);
  }, [announce]);
  return { foldable: !unfolded && !shown, unfold };
}

export { type Fold, useFold };
