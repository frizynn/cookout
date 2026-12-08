import type { ClipboardEvent } from "react";

const NONE = 0;

export function pastedFiles(event: ClipboardEvent<HTMLTextAreaElement>): File[] {
  const clipboard = event.clipboardData;
  const files = [...clipboard.files];
  if (files.length > NONE) {
    return files;
  }
  const fromItems: File[] = [];
  for (const item of clipboard.items) {
    const file = item.kind === "file" && item.getAsFile();
    if (file instanceof File) {
      fromItems.push(file);
    }
  }
  return fromItems;
}
