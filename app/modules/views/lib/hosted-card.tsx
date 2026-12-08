import { HostedCardAvatar } from "./hosted-card-avatar.tsx";
import { HostedCardFacts } from "./hosted-card-facts.tsx";
import { HostedCardHead } from "./hosted-card-head.tsx";
import { HostedCardRole } from "./hosted-card-role.tsx";
import { HostedCardTasks } from "./hosted-card-tasks.tsx";
import { HostedCardUsage } from "./hosted-card-usage.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

interface HostedCardProps {
  readonly view: HostedView;
}

export function HostedCard(props: HostedCardProps): ReactNode {
  const { view } = props;
  const { page } = view;
  if (page === null) {
    return null;
  }
  return (
    <div className="flex flex-col gap-[18px]">
      <HostedCardHead page={page} view={view} />
      {view.state.drafting === "avatar" && <HostedCardAvatar page={page} view={view} />}
      <HostedCardFacts page={page} view={view} />
      <HostedCardUsage view={view} />
      <HostedCardTasks view={view} />
      <HostedCardRole page={page} view={view} />
    </div>
  );
}
