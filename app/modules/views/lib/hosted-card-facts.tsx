import { AgentBars, AgentFact, InfoButton } from "../../design-system/agent-page.tsx";
import { answersOf, channelsOf, levelOf, ownerOf, usageOf } from "./hosted-card-text.ts";
import { HostedCardState } from "./hosted-card-state.tsx";
import type { HostedPage } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = {
  answers: "Contesta",
  channels: "Canales",
  chat: "Tu chat",
  chatInfo: "Quién ve tu chat",
  chatText: "Tu conversación con el bot es tuya: no la ve nadie más, tampoco su dueño ni un admin.",
  days: "Corridas por día, los últimos 7 días",
  level: "Nivel",
  levelInfo: "Qué hace solo",
  notices: "Publica",
  owner: "Dueño",
  private: "Privado",
  week: "7 días",
} as const;

interface HostedCardFactsProps {
  readonly view: HostedView;
  readonly page: HostedPage;
}

export function HostedCardFacts(props: HostedCardFactsProps): ReactNode {
  const { page, view } = props;
  const level = levelOf(view.permissions);
  const usage = usageOf(view.usage);
  return (
    <>
      <AgentFact label={TEXT.owner}>{ownerOf(page)}</AgentFact>
      <HostedCardState settings={page.settings} view={view} />
      <AgentFact label={TEXT.answers}>{answersOf(page)}</AgentFact>
      {typeof page.notices === "string" && <AgentFact label={TEXT.notices}>{page.notices}</AgentFact>}
      <AgentFact label={TEXT.chat}>
        {TEXT.private}
        <InfoButton label={TEXT.chatInfo} text={TEXT.chatText} />
      </AgentFact>
      {level !== null && (
        <AgentFact label={TEXT.level}>
          {level.title}
          <InfoButton label={TEXT.levelInfo} text={level.detail} />
        </AgentFact>
      )}
      <AgentFact label={TEXT.channels}>{channelsOf(page.settings)}</AgentFact>
      {view.usage !== null && (
        <AgentFact label={TEXT.week}>
          {usage}
          <AgentBars days={view.usage.days} label={TEXT.days} />
        </AgentFact>
      )}
    </>
  );
}
