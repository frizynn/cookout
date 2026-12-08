import type { ComposerImage, ComposerImages } from "../../design-system/layout.tsx";
import type { PendingAttachment, PendingAttachments } from "../../composer/index.ts";
import { useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { LandingContext } from "../../landing/index.ts";
import { createPendingAttachments } from "../../composer/index.ts";
import { removedFocus } from "./removed-focus.ts";

const SENT: ReadonlySet<string> = new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);

interface ComposingImages {
  readonly place: string;
  readonly form: string;
  readonly text: Pick<ComposerImages, "attach" | "label" | "removeLabel">;
}

interface UsedImages {
  readonly images: ComposerImages;
  readonly take: () => readonly Blob[];
}

function shownOf(pending: readonly PendingAttachment[]): readonly ComposerImage[] {
  return pending.flatMap(({ key, name, preview }) => {
    if (preview === null) {
      return [];
    }
    return [{ key, name, preview }];
  });
}

function takenFrom(attachments: PendingAttachments): readonly Blob[] {
  const taken = attachments.snapshot().attachments.map(({ file }) => file);
  attachments.clear();
  return taken;
}

function storeOf(stores: Map<string, PendingAttachments>, place: string): PendingAttachments {
  const store = stores.get(place) ?? createPendingAttachments();
  stores.set(place, store);
  return store;
}

export function useComposerImages(composing: ComposingImages): UsedImages {
  const { form, place, text } = composing;
  const stores = useMemo(() => new Map<string, PendingAttachments>(), []);
  const attachments = storeOf(stores, place);
  const { attachments: pending } = useSyncExternalStore(attachments.subscribe, attachments.snapshot);
  const { watch } = useContext(LandingContext);
  const handleAdd = useCallback(
    (files: readonly File[]) => {
      attachments.attach(files.filter((file) => SENT.has(file.type)));
    },
    [attachments],
  );
  const handleRemove = useCallback(
    (key: number) => {
      watch(removedFocus({ form, key, pending: attachments.snapshot().attachments }));
      attachments.remove(key);
    },
    [attachments, form, watch],
  );
  const take = useCallback(() => takenFrom(attachments), [attachments]);
  const images = useMemo(
    () => ({ ...text, list: shownOf(pending), onAdd: handleAdd, onRemove: handleRemove }),
    [handleAdd, handleRemove, pending, text],
  );
  return { images, take };
}
