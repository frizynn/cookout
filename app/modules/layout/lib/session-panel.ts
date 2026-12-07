import type { BrowserStorage } from "../../browser-storage/index.ts";
import { storageKeys } from "../../browser-storage/index.ts";

const sessionPanelTabs = ["changes", "files", "terminal"] as const;

type SessionPanelTab = (typeof sessionPanelTabs)[number];

interface SessionPanelLayout {
  readonly open: boolean;
  readonly tab: SessionPanelTab | null;
  readonly width: number;
}

interface SessionBeside {
  readonly host: string;
  readonly session: string;
  readonly width: number;
}

interface SessionPanelState {
  readonly sessionPanel: SessionPanelLayout;
  readonly sessionBeside: SessionBeside | null;
}

interface SessionPanel {
  readonly showSessionTab: (tab: string) => void;
  readonly toggleSessionPanel: () => void;
  readonly closeSessionPanel: () => void;
  readonly resizeSessionPanel: (width: number) => void;
  readonly openBeside: (host: string, session: string) => void;
  readonly closeBeside: () => void;
  readonly resizeBeside: (width: number) => void;
}

const sessionPanelWidths = { max: 900, min: 320, start: 460, step: 24 } as const;
const besideWidths = { max: 1100, min: 320, start: 560, step: 24 } as const;

const PANEL_KEY = storageKeys.sessionPanel;
const BESIDE_KEY = storageKeys.sessionBeside;

function isTab(value: unknown): value is SessionPanelTab {
  return sessionPanelTabs.some((tab) => tab === value);
}

function within(value: number, { max, min }: { readonly max: number; readonly min: number }): number {
  return Math.min(max, Math.max(min, Math.round(value)));
}

function read(storage: BrowserStorage, key: string): Partial<Record<string, unknown>> {
  const stored = storage.getItem(key);
  if (stored === null) {
    return {};
  }
  try {
    const value: unknown = JSON.parse(stored);
    if (typeof value !== "object" || value === null) {
      return {};
    }
    return value;
  } catch {
    return {};
  }
}

function tabOf(value: unknown): SessionPanelTab | null {
  if (isTab(value)) {
    return value;
  }
  return null;
}

function widthOf(value: unknown): number {
  if (typeof value !== "number") {
    return sessionPanelWidths.start;
  }
  return within(value, sessionPanelWidths);
}

function besideOf(held: Readonly<Partial<Record<string, unknown>>>): SessionBeside | null {
  const { host, session, width } = held;
  if (typeof host !== "string" || typeof session !== "string") {
    return null;
  }
  if (typeof width !== "number") {
    return { host, session, width: besideWidths.start };
  }
  return { host, session, width: within(width, besideWidths) };
}

function storedSessionPanel(storage: BrowserStorage): SessionPanelState {
  const held = read(storage, PANEL_KEY);
  return {
    sessionBeside: besideOf(read(storage, BESIDE_KEY)),
    sessionPanel: { open: held["open"] === true, tab: tabOf(held["tab"]), width: widthOf(held["width"]) },
  };
}

interface SessionPanelOf {
  readonly storage: BrowserStorage;
  readonly publish: (next: Partial<SessionPanelState>) => void;
  readonly snapshot: () => SessionPanelState;
}

function sessionPanel({ publish, snapshot, storage }: SessionPanelOf): SessionPanel {
  function keep(next: SessionPanelLayout): void {
    storage.setItem(PANEL_KEY, JSON.stringify(next));
    publish({ sessionPanel: next });
  }
  function keepBeside(next: SessionBeside | null): void {
    if (next === null) {
      storage.removeItem(BESIDE_KEY);
    }
    if (next !== null) {
      storage.setItem(BESIDE_KEY, JSON.stringify(next));
    }
    publish({ sessionBeside: next });
  }
  return {
    closeBeside: () => {
      keepBeside(null);
    },
    closeSessionPanel: () => {
      keep({ ...snapshot().sessionPanel, open: false });
    },
    openBeside: (host, session) => {
      keepBeside({ host, session, width: besideWidths.start });
    },
    resizeBeside: (width) => {
      const beside = snapshot().sessionBeside;
      if (beside !== null) {
        keepBeside({ ...beside, width: within(width, besideWidths) });
      }
    },
    resizeSessionPanel: (width) => {
      keep({ ...snapshot().sessionPanel, width: within(width, sessionPanelWidths) });
    },
    showSessionTab: (tab) => {
      if (isTab(tab)) {
        keep({ ...snapshot().sessionPanel, open: true, tab });
      }
    },
    toggleSessionPanel: () => {
      const shown = snapshot().sessionPanel;
      keep({ ...shown, open: !shown.open });
    },
  };
}

export {
  besideWidths,
  type SessionBeside,
  type SessionPanel,
  type SessionPanelLayout,
  type SessionPanelState,
  type SessionPanelTab,
  sessionPanel,
  sessionPanelWidths,
  storedSessionPanel,
};
