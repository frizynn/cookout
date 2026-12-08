import type { ComposerImages } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import { useComposerImages } from "./use-composer-images.ts";
import { useSessionChips } from "./use-session-chips.ts";

const IMAGES = {
  attach: "Attach images",
  label: "Images to send",
  removeLabel: (name: string) => `Remove ${name}`,
} as const;

interface SessionComposer {
  readonly chips: readonly string[];
  readonly images: ComposerImages;
  readonly take: () => readonly Blob[];
}

export function useSessionComposer(composing: {
  readonly view: HostSessionView;
  readonly form: string;
}): SessionComposer {
  const { form, view } = composing;
  const chips = useSessionChips(view.chat.settings);
  const place = `${view.place.host}/${view.place.session}`;
  const { images, take } = useComposerImages({ form, place, text: IMAGES });
  return { chips, images, take };
}
