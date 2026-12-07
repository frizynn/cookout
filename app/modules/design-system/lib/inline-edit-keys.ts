import type { KeyboardEvent } from "react";

interface Keyed {
  readonly event: KeyboardEvent<HTMLInputElement> | KeyboardEvent<HTMLTextAreaElement>;
  readonly onCancel: () => void;
}

function savesOn({ event }: Pick<Keyed, "event">): boolean {
  return event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing;
}

function onInlineKey({ event, onCancel }: Keyed): void {
  const { form } = event.currentTarget;
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    onCancel();
    return;
  }
  if (form === null || !savesOn({ event })) {
    return;
  }
  event.preventDefault();
  form.requestSubmit();
}

export { onInlineKey };
