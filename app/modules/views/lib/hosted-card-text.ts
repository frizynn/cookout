import type { HostedPage, HostedPermissions, HostedSettings, HostedUsage } from "../../agent-sessions/hosted-agents.ts";

const TEXT = {
  levels: {
    act: { detail: "Reads and writes without asking. An admin approves it.", title: "Act alone" },
    ask: { detail: "Reads on its own. Before it writes, it asks for your yes in its chat.", title: "Ask first" },
    read: { detail: "Reads and analyzes. It never writes, even with a tool that writes.", title: "Read only" },
  },
  none: "None",
  runs: (count: number) => `${String(count)} runs`,
  team: "The team",
} as const;

const SEPARATOR = " · ";
const BOARD = "cookout:";

interface LevelShown {
  readonly title: string;
  readonly detail: string;
}

function ownerOf(page: HostedPage): string {
  return page.settings.owner ?? TEXT.team;
}

function choiceLabel(settings: HostedSettings): string {
  for (const choice of settings.replyChoices) {
    if (choice.value === settings.replies) {
      return choice.label;
    }
  }
  return settings.replies;
}

function answersOf(page: HostedPage): string {
  if (typeof page.answers === "string" && page.answers !== "") {
    return page.answers;
  }
  return choiceLabel(page.settings);
}

function modeLabel(settings: HostedSettings): string {
  for (const choice of settings.modeChoices ?? []) {
    if (choice.value === settings.mode) {
      return choice.label;
    }
  }
  return "";
}

function channelsOf(settings: HostedSettings): string {
  if (!settings.replies.startsWith(BOARD)) {
    return TEXT.none;
  }
  return [`#${settings.replies.slice(BOARD.length)}`, modeLabel(settings)]
    .filter((part) => part !== "")
    .join(SEPARATOR);
}

function levelOf(permissions: HostedPermissions | null): LevelShown | null {
  if (permissions === null) {
    return null;
  }
  return TEXT.levels[permissions.level];
}

function usageOf(usage: HostedUsage | null): string {
  if (usage === null) {
    return "";
  }
  return [TEXT.runs(usage.runs), usage.cost ?? ""].filter((part) => part !== "").join(SEPARATOR);
}

export { answersOf, channelsOf, levelOf, ownerOf, usageOf };
