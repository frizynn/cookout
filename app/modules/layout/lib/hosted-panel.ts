import type { BrowserStorage } from "../../browser-storage/index.ts";
import { storageKeys } from "../../browser-storage/index.ts";

const hostedPanelSections = ["card", "memory", "skills", "permissions", "activity"] as const;

type HostedPanelSection = (typeof hostedPanelSections)[number];

interface AgentTidying {
  readonly name: string;
  readonly action: "deactivate" | "delete";
}

interface HostedPanelLayout {
  readonly open: boolean;
  readonly section: HostedPanelSection;
  readonly tidying: AgentTidying | null;
}

interface HostedPanelState {
  readonly hostedPanel: HostedPanelLayout;
}

interface HostedPanel {
  readonly showHostedSection: (section: string) => void;
  readonly toggleHostedPanel: () => void;
  readonly closeHostedPanel: () => void;
  readonly askTidy: (tidying: AgentTidying | null) => void;
}

const KEY = storageKeys.hostedPanel;
const CLOSED: HostedPanelLayout = { open: false, section: "card", tidying: null };
const HOSTED_ROUTE = /^#\/bots\/[^/?]+\/[^/?]+\/(?<section>[a-z]+)$/u;

const ROUTE_SECTIONS: Readonly<Record<string, HostedPanelSection>> = {
  activity: "activity",
  memory: "memory",
  permissions: "permissions",
  settings: "card",
  skills: "skills",
  tasks: "card",
};

function isSection(value: unknown): value is HostedPanelSection {
  return hostedPanelSections.some((section) => section === value);
}

function parsed(text: string): HostedPanelLayout {
  try {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null) {
      return CLOSED;
    }
    const held: Partial<Record<keyof HostedPanelLayout, unknown>> = value;
    if (!isSection(held.section)) {
      return { ...CLOSED, open: held.open === true };
    }
    return { open: held.open === true, section: held.section, tidying: null };
  } catch {
    return CLOSED;
  }
}

function storedHostedPanel(storage: BrowserStorage): HostedPanelState {
  const stored = storage.getItem(KEY);
  if (stored === null) {
    return { hostedPanel: CLOSED };
  }
  return { hostedPanel: parsed(stored) };
}

function routeSection(hash: string): HostedPanelSection | null {
  if (!HOSTED_ROUTE.test(hash)) {
    return null;
  }
  return ROUTE_SECTIONS[hash.replace(HOSTED_ROUTE, "$<section>")] ?? null;
}

interface HostedPanelOf {
  readonly storage: BrowserStorage;
  readonly publish: (next: Partial<HostedPanelState>) => void;
  readonly snapshot: () => HostedPanelState;
  readonly follow: (hash: string) => void;
}

function hostedPanel({ follow, publish, snapshot, storage }: HostedPanelOf): HostedPanel & {
  readonly followRoute: (hash: string) => void;
} {
  let followed = false;
  function keep(next: HostedPanelLayout): void {
    storage.setItem(KEY, JSON.stringify({ open: next.open, section: next.section }));
    publish({ hostedPanel: next });
  }
  return {
    askTidy: (tidying) => {
      publish({ hostedPanel: { ...snapshot().hostedPanel, tidying } });
    },
    closeHostedPanel: () => {
      keep({ ...snapshot().hostedPanel, open: false });
    },
    followRoute: (hash) => {
      follow(hash);
      const section = routeSection(hash);
      if (!followed && section !== null) {
        publish({ hostedPanel: { ...snapshot().hostedPanel, open: true, section } });
      }
      followed = true;
    },
    showHostedSection: (section) => {
      const shown = snapshot().hostedPanel;
      if (!isSection(section)) {
        return;
      }
      keep({ ...shown, open: !(shown.open && shown.section === section), section });
    },
    toggleHostedPanel: () => {
      const shown = snapshot().hostedPanel;
      keep({ ...shown, open: !shown.open });
    },
  };
}

export {
  type AgentTidying,
  type HostedPanel,
  type HostedPanelLayout,
  type HostedPanelSection,
  type HostedPanelState,
  hostedPanel,
  storedHostedPanel,
};
