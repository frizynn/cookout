import type { HostSessionSettings } from "../../agent-sessions/host-session-asks.ts";
import { useMemo } from "react";

function useSessionChips(settings: HostSessionSettings): readonly string[] {
  return useMemo(
    () => [settings.model, settings.effort, settings.permissions].filter((chip) => typeof chip === "string"),
    [settings],
  );
}

export { useSessionChips };
