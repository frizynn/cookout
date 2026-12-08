import { FactRow, InfoButton, SettingsCard } from "../../design-system/agent-page.tsx";
import { answersOf, channelsOf, levelOf } from "./hosted-card-text.ts";
import type { HostedPage } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = {
  answers: "Contesta",
  channels: "Canales",
  chat: "Tu chat",
  chatInfo: "Quién ve tu chat",
  chatText: "Tu conversación con el bot es tuya: no la ve nadie más, tampoco su dueño ni un admin.",
  heading: "Detalles",
  level: "Nivel",
  levelInfo: "Qué hace solo",
  notices: "Publica",
  private: "Privado",
} as const;

interface HostedCardFactsProps {
  readonly view: HostedView;
  readonly page: HostedPage;
}

export function HostedCardFacts(props: HostedCardFactsProps): ReactNode {
  const { page, view } = props;
  const level = levelOf(view.permissions);
  return (
    <SettingsCard title={TEXT.heading}>
      <FactRow icon="chat" label={TEXT.answers}>
        <span className="truncate">{answersOf(page)}</span>
      </FactRow>
      {typeof page.notices === "string" && (
        <FactRow icon="send" label={TEXT.notices}>
          <span className="truncate">{page.notices}</span>
        </FactRow>
      )}
      <FactRow icon="hash" label={TEXT.channels}>
        <span className="truncate">{channelsOf(page.settings)}</span>
      </FactRow>
      {level !== null && (
        <FactRow icon="shield" label={TEXT.level}>
          <span className="truncate">{level.title}</span>
          <InfoButton label={TEXT.levelInfo} text={level.detail} />
        </FactRow>
      )}
      <FactRow icon="lock" label={TEXT.chat}>
        <span className="truncate">{TEXT.private}</span>
        <InfoButton label={TEXT.chatInfo} text={TEXT.chatText} />
      </FactRow>
    </SettingsCard>
  );
}
