import type { HostedPage, HostedPermissions, HostedSettings, HostedUsage } from "../../agent-sessions/hosted-agents.ts";

const TEXT = {
  levels: {
    act: { detail: "Lee y escribe sin preguntar. Lo aprueba un admin.", title: "Actuar solo" },
    ask: { detail: "Lee solo. Antes de escribir te pide el sí en su chat.", title: "Preguntar antes" },
    read: { detail: "Lee y analiza. Nunca escribe, aunque tenga una herramienta que escribe.", title: "Sólo lectura" },
  },
  none: "Ninguno",
  runs: (count: number) => `${String(count)} corridas`,
  team: "El equipo",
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
