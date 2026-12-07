import { HostedChat } from "./hosted-chat.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

interface HostedChatSectionProps {
  readonly view: HostedView;
}

export function HostedChatSection(props: HostedChatSectionProps): ReactNode {
  return <HostedChat route={props.view.route} />;
}
