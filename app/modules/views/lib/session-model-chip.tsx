import { FootPopover } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionModelChoice } from "./session-model-choice.tsx";

const TEXT = { label: "Change model" } as const;

const MODELS = [
  { alias: "default", detail: "The account's default", label: "Default" },
  { alias: "opus", detail: "Complex work and everyday tasks", label: "Opus" },
  { alias: "fable", detail: "The toughest challenges", label: "Fable" },
  { alias: "sonnet", detail: "Efficient for simpler tasks", label: "Sonnet" },
  { alias: "haiku", detail: "Fastest for quick answers", label: "Haiku" },
] as const;

interface SessionModelChipProps {
  readonly view: HostSessionView;
}

export function SessionModelChip(props: SessionModelChipProps): ReactNode {
  const { view } = props;
  const current = view.chat.settings.model ?? null;
  if (current === null) {
    return null;
  }
  return (
    <FootPopover label={TEXT.label} trigger={current}>
      {MODELS.map((model) => (
        <SessionModelChoice current={current} key={model.alias} model={model} view={view} />
      ))}
    </FootPopover>
  );
}
