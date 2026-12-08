import { FactRow, InfoButton, SettingsCard } from "../../design-system/agent-page.tsx";
import { answersOf, channelsOf, levelOf } from "./hosted-card-text.ts";
import type { HostedPage } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = {
  answers: "Answers",
  channels: "Channels",
  chat: "Your chat",
  chatInfo: "Who sees your chat",
  chatText: "Your chat with the bot is yours: no one else sees it, not its owner and not an admin.",
  heading: "Details",
  level: "Level",
  levelInfo: "What it does on its own",
  notices: "Posts",
  private: "Private",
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
