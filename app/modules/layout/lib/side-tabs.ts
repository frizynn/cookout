import type { BrowserStorage } from "../../browser-storage/index.ts";
import { storageKeys } from "../../browser-storage/index.ts";

const sidebarTabs = ["channels", "sessions", "bots"] as const;

const OLD_SESSIONS_TAB = "agents";

const panelTabs = ["overview", "settings", "activity"] as const;

type SidebarTab = (typeof sidebarTabs)[number];

type PanelTab = (typeof panelTabs)[number];

interface SideTabsState {
  readonly sidebarTab: SidebarTab;
  readonly channelPanel: boolean;
  readonly panelTab: PanelTab;
}

interface SideTabs {
  readonly showSidebarTab: (tab: string) => void;
  readonly toggleChannelPanel: () => void;
  readonly closeChannelPanel: () => void;
  readonly showPanelTab: (tab: string) => void;
}

const SIDEBAR_TAB_KEY = storageKeys.sidebarTab;

function isSidebarTab(value: string | null): value is SidebarTab {
  return sidebarTabs.some((tab) => tab === value);
}

function isPanelTab(value: string): value is PanelTab {
  return panelTabs.some((tab) => tab === value);
}

function storedTab(storage: BrowserStorage): SidebarTab {
  const stored = storage.getItem(SIDEBAR_TAB_KEY);
  if (isSidebarTab(stored)) {
    return stored;
  }
  if (stored === OLD_SESSIONS_TAB) {
    return "sessions";
  }
  return "channels";
}

function storedSideTabs(storage: BrowserStorage): SideTabsState {
  return { channelPanel: false, panelTab: "overview", sidebarTab: storedTab(storage) };
}

interface SideTabsOf {
  readonly storage: BrowserStorage;
  readonly publish: (next: Partial<SideTabsState>) => void;
  readonly snapshot: () => SideTabsState;
}

function sideTabs({ publish, snapshot, storage }: SideTabsOf): SideTabs {
  return {
    closeChannelPanel: () => {
      publish({ channelPanel: false });
    },
    showPanelTab: (tab) => {
      if (isPanelTab(tab)) {
        publish({ panelTab: tab });
      }
    },
    showSidebarTab: (tab) => {
      if (isSidebarTab(tab)) {
        storage.setItem(SIDEBAR_TAB_KEY, tab);
        publish({ sidebarTab: tab });
      }
    },
    toggleChannelPanel: () => {
      publish({ channelPanel: !snapshot().channelPanel });
    },
  };
}

export { type PanelTab, type SideTabs, type SideTabsState, sideTabs, storedSideTabs };
