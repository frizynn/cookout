import { Button } from "../../design-system/controls.tsx";
import { PanelFooter } from "../../design-system/layout.tsx";
import type { PanelRouting } from "./use-panel-routing.ts";
import type { ReactNode } from "react";

const TEXT = {
  discard: "Discard",
  failed: "Couldn't save it.",
  save: "Save",
  saving: "Saving…",
  unsaved: "Unsaved routing",
} as const;

interface RoutingSaveBarProps {
  readonly routing: PanelRouting;
}

function noteOf(routing: PanelRouting): string {
  if (routing.refusal !== null) {
    return `${TEXT.failed} ${routing.refusal}`;
  }
  return TEXT.unsaved;
}

function saveOf(routing: PanelRouting): string {
  if (routing.saving) {
    return TEXT.saving;
  }
  return TEXT.save;
}

export function RoutingSaveBar(props: RoutingSaveBarProps): ReactNode {
  const { routing } = props;
  const handleDiscard = routing.discard;
  const handleSave = routing.save;
  return (
    <PanelFooter>
      <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{noteOf(routing)}</span>
      <Button disabled={routing.saving} onClick={handleDiscard} tone="quiet">
        {TEXT.discard}
      </Button>
      <Button disabled={routing.saving} onClick={handleSave} tone="solid">
        {saveOf(routing)}
      </Button>
    </PanelFooter>
  );
}
