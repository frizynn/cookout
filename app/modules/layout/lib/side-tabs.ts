import type { BrowserStorage } from "../../browser-storage/index.ts";
import { storageKeys } from "../../browser-storage/index.ts";

const sidebarTabs = ["channels", "agents"] as const;

const channelPanelTabs = ["overview", "settings", "activity"] as const;

type SidebarTab = (typeof sidebarTabs)[number];

type ChannelPanelTab = (typeof channelPanelTabs)[number];

interface SideTabsState {
  readonly sidebarTab: SidebarTab;
  readonly channelPanel: boolean;
  readonly channelPanelTab: ChannelPanelTab;
}

interface SideTabs {
  readonly showSidebarTab: (tab: string) => void;
  readonly toggleChannelPanel: () => void;
  readonly closeChannelPanel: () => void;
  readonly showChannelPanelTab: (tab: string) => void;
}

const SIDEBAR_TAB_KEY = storageKeys.sidebarTab;

function isSidebarTab(value: string | null): value is SidebarTab {
  return sidebarTabs.some((tab) => tab === value);
}

function isChannelPanelTab(value: string): value is ChannelPanelTab {
  return channelPanelTabs.some((tab) => tab === value);
}

function storedTab(storage: BrowserStorage): SidebarTab {
  const stored = storage.getItem(SIDEBAR_TAB_KEY);
  if (isSidebarTab(stored)) {
    return stored;
  }
  return "channels";
}

function storedSideTabs(storage: BrowserStorage): SideTabsState {
  return { channelPanel: false, channelPanelTab: "overview", sidebarTab: storedTab(storage) };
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
    showChannelPanelTab: (tab) => {
      if (isChannelPanelTab(tab)) {
        publish({ channelPanelTab: tab });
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

export {
  type ChannelPanelTab,
  type SideTabs,
  type SideTabsState,
  type SidebarTab,
  channelPanelTabs,
  sideTabs,
  sidebarTabs,
  storedSideTabs,
};
