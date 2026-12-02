import { PanelGroup, PanelRow } from "../../design-system/layout.tsx";
import type { ChannelPanelState } from "./use-channel-panel.ts";
import type { OptionRowChoice } from "../../design-system/controls.tsx";
import { PanelChoices } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";

const TEXT = {
  label: "Who answers",
  nobody: "No one",
  nobodyHint: "Only an @mention wakes an agent",
  owner: "The channel's owner",
  router: "A router picks",
} as const;

interface WhoAnswersProps {
  readonly panel: ChannelPanelState;
}

const NOBODY: OptionRowChoice = { hint: TEXT.nobodyHint, label: TEXT.nobody, name: "" };

function choicesOf(panel: ChannelPanelState): readonly OptionRowChoice[] {
  const agents = panel.agents.map((agent) => ({ hint: `@${agent.name}`, label: agent.shown, name: agent.name }));
  return [...agents, NOBODY];
}

function answererOf(panel: ChannelPanelState): { readonly title: string; readonly detail: string } {
  const { owner, router } = panel.routing.fields;
  if (router !== "") {
    return { detail: router, title: TEXT.router };
  }
  if (owner === "") {
    return { detail: TEXT.nobodyHint, title: TEXT.nobody };
  }
  return { detail: TEXT.owner, title: `@${owner}` };
}

export function WhoAnswers(props: WhoAnswersProps): ReactNode {
  const { panel } = props;
  const { routing } = panel;
  const handleChoose = routing.editOwner;
  if (panel.admin && routing.fields.router === "") {
    return (
      <PanelChoices
        choices={choicesOf(panel)}
        label={TEXT.label}
        onChoose={handleChoose}
        value={routing.fields.owner}
      />
    );
  }
  const answerer = answererOf(panel);
  return (
    <PanelGroup label={TEXT.label}>
      <PanelRow detail={answerer.detail} title={answerer.title} />
    </PanelGroup>
  );
}
