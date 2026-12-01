import type { ChannelCreation } from "../../board/index.ts";
import { NewChannelButton } from "./new-channel-button.tsx";
import { OrganizeButton } from "./organize-button.tsx";
import type { ReactNode } from "react";

interface SidebarHeadingButtonsProps {
  readonly creation: ChannelCreation;
}

export function SidebarHeadingButtons(props: SidebarHeadingButtonsProps): ReactNode {
  return (
    <>
      <OrganizeButton />
      <NewChannelButton creation={props.creation} />
    </>
  );
}
