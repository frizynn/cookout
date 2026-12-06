import type { Message, MessageId } from "../../sdk/index.ts";
import { createContext, useMemo } from "react";
import { quotedIdsOf } from "./quoted-ids.ts";

const NO_CARDS: readonly MessageId[] = [];

const QuotedCards = createContext<readonly MessageId[]>(NO_CARDS);

function useQuotedIds({ id, text }: Pick<Message, "id" | "text">): readonly MessageId[] {
  return useMemo(
    () => quotedIdsOf({ origin: globalThis.location.origin, text }).filter((quoted) => quoted !== id),
    [id, text],
  );
}

export { QuotedCards, useQuotedIds };
