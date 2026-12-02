import type { ComponentProps, ReactNode } from "react";
import { NavCard, NavHeading } from "../../design-system/layout.tsx";
import type { ChannelCreation } from "../../board/index.ts";
import { ChannelRows } from "./channel-rows.tsx";
import type { Keymap } from "../../keymap/index.ts";
import type { Looking } from "./use-unread-levels.ts";
import { NewChannel } from "./new-channel.tsx";
import type { Route } from "../../paths/index.ts";
import { SidebarHeadingButtons } from "./sidebar-heading-buttons.tsx";
import { useIsAdmin } from "./use-is-admin.ts";
import { useMemo } from "react";

const TEXT = { channels: "Channels" } as const;

interface SidebarLinksProps {
  readonly creation: ChannelCreation;
  readonly keymap: Keymap;
  readonly me: string;
  readonly route: Route;
  readonly unread: Looking["unread"];
  readonly counts: ComponentProps<typeof ChannelRows>["counts"];
}

export type { SidebarLinksProps };

export function SidebarLinks(props: SidebarLinksProps): ReactNode {
  const admin = useIsAdmin(props.me);
  const actions = useMemo(
    () => ({ admin, keymap: props.keymap, unread: props.unread }),
    [admin, props.keymap, props.unread],
  );
  return (
    <>
      <NavHeading label={TEXT.channels}>
        <SidebarHeadingButtons creation={props.creation} />
      </NavHeading>
      <NavCard>
        <ChannelRows actions={actions} route={props.route} counts={props.counts} />
      </NavCard>
      <NewChannel creation={props.creation} keymap={props.keymap} />
    </>
  );
}
