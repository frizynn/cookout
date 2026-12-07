import { HostedCardFacts } from "./hosted-card-facts.tsx";
import { HostedCardRole } from "./hosted-card-role.tsx";
import { HostedCardTasks } from "./hosted-card-tasks.tsx";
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
    <>
      <HostedCardFacts page={page} view={view} />
      <HostedCardTasks view={view} />
      <HostedCardRole page={page} view={view} />
    </>
  );
}
