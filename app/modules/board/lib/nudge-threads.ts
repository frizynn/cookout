import type { MessageId } from "../../sdk/index.ts";

interface ThreadNudge {
  readonly parent: { readonly id: MessageId };
}

function newestPerThread<Entry extends ThreadNudge>(newestFirst: readonly Entry[]): readonly Entry[] {
  const seen = new Set<MessageId>();
  return newestFirst.filter(({ parent }) => {
    if (seen.has(parent.id)) {
      return false;
    }
    seen.add(parent.id);
    return true;
  });
}

export { newestPerThread };
