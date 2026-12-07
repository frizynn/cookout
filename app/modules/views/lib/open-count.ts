import type { InboxRows } from "./use-inbox-rows.ts";
import type { UnreadState } from "../../unread/index.ts";
import { alertGroupsOf } from "./alert-groups.ts";
import { besideCountOf } from "./beside-count.ts";

interface OpenCountOf {
  readonly rows: InboxRows;
  readonly state: UnreadState;
}

type Loaded = Extract<UnreadState, { readonly status: "loaded" }>;

function needsYouCountOf(state: Loaded): number {
  return besideCountOf(state) - state.alerts.length + alertGroupsOf(state.alerts).length;
}

function openCountOf({ rows, state }: OpenCountOf): number | null {
  if (state.status !== "loaded") {
    return null;
  }
  return rows.rows.length + needsYouCountOf(state);
}

export { needsYouCountOf, openCountOf };
