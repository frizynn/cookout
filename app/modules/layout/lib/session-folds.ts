import type { BrowserStorage } from "../../browser-storage/index.ts";
import { storageKeys } from "../../browser-storage/index.ts";

interface SessionFoldsLayout {
  readonly order: readonly string[];
  readonly sessions: readonly string[];
  readonly closed: readonly string[];
}

interface SessionFoldsState {
  readonly sessionFolds: SessionFoldsLayout;
}

interface SessionFolds {
  readonly toggleSessionGroup: (key: string) => void;
  readonly sortSessions: (sorted: Pick<SessionFoldsLayout, "order" | "sessions">) => void;
}

const KEY = storageKeys.sessionFolds;
const NOTHING: SessionFoldsLayout = { closed: [], order: [], sessions: [] };

function texts(value: unknown): readonly string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

function parsed(text: string): SessionFoldsLayout {
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null) {
      return NOTHING;
    }
    const held: Partial<Record<keyof SessionFoldsLayout, unknown>> = value;
    return { closed: texts(held.closed), order: texts(held.order), sessions: texts(held.sessions) };
  } catch {
    return NOTHING;
  }
}

function storedSessionFolds(storage: BrowserStorage): SessionFoldsState {
  const stored = storage.getItem(KEY);
  if (stored === null) {
    return { sessionFolds: NOTHING };
  }
  return { sessionFolds: parsed(stored) };
}

interface SessionFoldsOf {
  readonly storage: BrowserStorage;
  readonly publish: (next: Partial<SessionFoldsState>) => void;
  readonly snapshot: () => SessionFoldsState;
}

function sessionFolds({ publish, snapshot, storage }: SessionFoldsOf): SessionFolds {
  function keep(next: SessionFoldsLayout): void {
    storage.setItem(KEY, JSON.stringify(next));
    publish({ sessionFolds: next });
  }
  return {
    sortSessions: (sorted) => {
      keep({ ...snapshot().sessionFolds, ...sorted });
    },
    toggleSessionGroup: (key) => {
      const { closed } = snapshot().sessionFolds;
      if (closed.includes(key)) {
        keep({ ...snapshot().sessionFolds, closed: closed.filter((shut) => shut !== key) });
        return;
      }
      keep({ ...snapshot().sessionFolds, closed: [...closed, key] });
    },
  };
}

export { type SessionFolds, type SessionFoldsState, sessionFolds, storedSessionFolds };
