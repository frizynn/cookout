import type { InboxItem } from "../../sdk/index.ts";
import { shownSince } from "./earlier-order.ts";

interface EarlierLoaded {
  readonly items: readonly InboxItem[];
  readonly hasMore: boolean;
}

function sinceOf({ hasMore, items }: EarlierLoaded): number {
  return shownSince({ hasMore, times: items.map(({ message }) => message.createdAt) });
}

export { sinceOf };
