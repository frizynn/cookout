import type { ChannelName, CookoutClient, CookoutEvent, Refusal } from "../../sdk/index.ts";
import { refusalOf } from "../../sdk/index.ts";

type ChannelDeletingClient = Pick<CookoutClient, "deleteChannel">;

interface ChannelDeleting {
  readonly asked: ChannelName | null;
  readonly pending: boolean;
  readonly refusal: Refusal | null;
}

interface ChannelDeletes {
  readonly askDeleteChannel: (channel: ChannelName) => void;
  readonly cancelDeleteChannel: () => void;
  readonly deleteChannel: () => void;
  readonly channelDeleting: () => ChannelDeleting;
}

interface ChannelDeletingOptions {
  readonly client: ChannelDeletingClient;
  readonly changed: () => void;
  readonly heard: (event: CookoutEvent) => void;
}

async function after(previous: Promise<void> | null, step: () => Promise<void>): Promise<void> {
  await previous;
  await step();
}

const NOT_ASKED: ChannelDeleting = { asked: null, pending: false, refusal: null };

function channelDeletingCalls({ changed, client, heard }: ChannelDeletingOptions): ChannelDeletes {
  let state = NOT_ASKED;
  let queue: Promise<void> | null = null;

  function become(next: ChannelDeleting): void {
    state = next;
    changed();
  }

  async function remove(name: ChannelName): Promise<void> {
    try {
      const { channel } = await client.deleteChannel(name);
      become(NOT_ASKED);
      heard({ channel, type: "channel-deleted" });
    } catch (error: unknown) {
      become({ ...state, pending: false, refusal: refusalOf(error) });
    }
  }

  return {
    askDeleteChannel: (channel) => {
      become({ ...NOT_ASKED, asked: channel });
    },
    cancelDeleteChannel: () => {
      become(NOT_ASKED);
    },
    channelDeleting: () => state,
    deleteChannel: () => {
      const { asked } = state;
      if (asked === null || state.pending) {
        return;
      }
      become({ ...state, pending: true, refusal: null });
      queue = after(queue, async () => {
        await remove(asked);
      });
    },
  };
}

export { type ChannelDeletes, type ChannelDeleting, type ChannelDeletingClient, channelDeletingCalls };
