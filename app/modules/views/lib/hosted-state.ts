import type { HostedView } from "./use-hosted.ts";

const TEXT = { active: "Activo", paused: "Pausado", working: "Trabajando" } as const;

interface HostedStateShown {
  readonly label: string;
  readonly tone: "amber" | "gray" | "green";
}

const ACTIVE: HostedStateShown = { label: TEXT.active, tone: "green" };

function stateOf(view: HostedView): HostedStateShown {
  const { listed } = view;
  if (listed === null) {
    return ACTIVE;
  }
  if (listed.paused === true) {
    return { label: TEXT.paused, tone: "gray" };
  }
  if (listed.state === "working") {
    return { label: TEXT.working, tone: "amber" };
  }
  return ACTIVE;
}

export { stateOf };
