import type { Channel, ChannelName } from "../../sdk/index.ts";
import type { ComponentProps, ReactNode } from "react";
import { ChannelHeaderControls } from "./channel-header-controls.tsx";
import { ChannelSettingsDialog } from "./channel-settings-dialog.tsx";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { Identities } from "../../composer/index.ts";
import type { SubscriptionsState } from "../../board/index.ts";
import { isAdmin } from "./is-admin.ts";
import { useChannelSettings } from "./use-channel-settings.ts";
import { useSyncExternalStore } from "react";

const TEXT = { settings: "Settings" } as const;

interface ChannelHeaderToolsProps {
  readonly channel: ChannelName;
  readonly found: Channel | null;
  readonly identities: Identities;
  readonly me: string;
  readonly subscribed: SubscriptionsState;
  readonly layout: ComponentProps<typeof ChannelHeaderControls>["layout"];
}

export function ChannelHeaderTools(props: ChannelHeaderToolsProps): ReactNode {
  const { channel, found, identities, subscribed } = props;
  const listed = useSyncExternalStore(identities.subscribe, identities.snapshot);
  const settings = useChannelSettings({ channel, found });
  const admin = isAdmin({ identities: listed, me: props.me });
  const handleOpen = settings.show;
  return (
    <span className="flex items-center gap-2">
      {admin && <IconActionButton icon="settings" label={TEXT.settings} onClick={handleOpen} />}
      <ChannelHeaderControls channel={channel} layout={props.layout} subscribed={subscribed} />
      {admin && <ChannelSettingsDialog channel={channel} identities={listed} settings={settings} />}
    </span>
  );
}
