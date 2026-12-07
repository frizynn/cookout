import type { BesideChoice } from "./use-beside-choices.ts";
import { HeaderPopover } from "../../design-system/layout.tsx";
import type { Layout } from "../../layout/index.ts";
import type { ReactNode } from "react";
import { SessionBesideChoice } from "./session-beside-choice.tsx";
import type { SessionRoute } from "../../paths/index.ts";
import { useBesideChoices } from "./use-beside-choices.ts";
import { useCallback } from "react";

const TEXT = {
  heading: "Open a session beside this one",
  label: "Split with another session",
  none: "No other session to open.",
} as const;

const NONE = 0;

interface SessionBesidePickerProps {
  readonly route: SessionRoute;
  readonly layout: Layout;
}

export function SessionBesidePicker(props: SessionBesidePickerProps): ReactNode {
  const { layout } = props;
  const choices = useBesideChoices(props.route);
  const handlePick = useCallback(
    (choice: BesideChoice) => {
      layout.openBeside(choice.host, choice.session);
    },
    [layout],
  );
  return (
    <HeaderPopover icon="columns" label={TEXT.label}>
      <h3 className="px-[6px] pt-[4px] text-[12px] font-medium text-muted-foreground">{TEXT.heading}</h3>
      {choices.length === NONE && <p className="px-[6px] text-[13px] text-muted-foreground">{TEXT.none}</p>}
      {choices.map((choice) => (
        <SessionBesideChoice choice={choice} key={`${choice.host}/${choice.session}`} onPick={handlePick} />
      ))}
    </HeaderPopover>
  );
}
