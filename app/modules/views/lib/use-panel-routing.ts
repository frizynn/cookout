import type { Channel, ChannelName } from "../../sdk/index.ts";
import { fieldsOf, requestOf } from "./wake-fields.ts";
import { useCallback, useMemo, useRef, useState } from "react";
import type { RoutingFields } from "./wake-fields.ts";
import { useBoardStore } from "./use-board.ts";

interface PanelRouting {
  readonly fields: RoutingFields;
  readonly edited: boolean;
  readonly saving: boolean;
  readonly refusal: string | null;
  readonly editOwner: (owner: string) => void;
  readonly save: () => void;
  readonly discard: () => void;
}

interface PanelRoutingOf {
  readonly channel: ChannelName;
  readonly found: Channel | null;
}

interface Saving {
  readonly saving: boolean;
  readonly refusal: string | null;
}

const IDLE: Saving = { refusal: null, saving: false };

function withOwner(saved: RoutingFields, owner: string | null): RoutingFields {
  if (owner === null) {
    return saved;
  }
  return { ...saved, owner };
}

function usePanelRouting({ channel, found }: PanelRoutingOf): PanelRouting {
  const { calls } = useBoardStore();
  const [owner, setOwner] = useState<string | null>(null);
  const [saving, setSaving] = useState<Saving>(IDLE);
  const running = useRef(Promise.resolve());
  const saved = useMemo(() => fieldsOf(found), [found]);
  const fields = withOwner(saved, owner);
  const edited = fields.owner !== saved.owner;
  const discard = useCallback(() => {
    setOwner(null);
    setSaving(IDLE);
  }, []);
  const save = useCallback(() => {
    setSaving({ refusal: null, saving: true });
    async function answered(): Promise<void> {
      const answer = await calls.setChannelRouting(channel, requestOf(fields));
      if ("refusal" in answer) {
        setSaving({ refusal: answer.refusal.message, saving: false });
        return;
      }
      setOwner(null);
      setSaving(IDLE);
    }
    running.current = answered();
  }, [calls, channel, fields]);
  return { discard, editOwner: setOwner, edited, fields, refusal: saving.refusal, save, saving: saving.saving };
}

export { type PanelRouting, usePanelRouting };
