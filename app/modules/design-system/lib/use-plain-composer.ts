import type { DragEvent, RefObject, SubmitEvent } from "react";
import { useCallback, useRef, useState } from "react";
import type { ComposerImages } from "./composer-images.ts";

type Submitted = Readonly<Pick<SubmitEvent<HTMLFormElement>, "preventDefault">>;
type FilesHandler = (files: readonly File[]) => void;

interface Composing {
  readonly field: string;
  readonly busy: boolean;
  readonly images: ComposerImages | null;
  readonly onSend: (text: string) => void;
}

interface PlainComposing {
  readonly form: RefObject<HTMLFormElement | null>;
  readonly ready: boolean;
  readonly onFiles: FilesHandler | null;
  readonly handleTyped: (typed: boolean) => void;
  readonly handleSubmit: (event: Submitted) => void;
  readonly handleDragOver: (event: DragEvent) => void;
  readonly handleDrop: (event: DragEvent) => void;
}

const FILES = "Files";
const NONE = 0;

function textOf(data: Readonly<FormData>, field: string): string {
  const value = data.get(field);
  if (typeof value !== "string") {
    return "";
  }
  return value.trim();
}

function filesOf(images: ComposerImages | null): FilesHandler | null {
  if (images === null) {
    return null;
  }
  return images.onAdd;
}

function attachedOf(images: ComposerImages | null): boolean {
  return images !== null && images.list.length > NONE;
}

function droppedOf(onFiles: FilesHandler | null, event: DragEvent): FilesHandler | null {
  if (onFiles === null || !event.dataTransfer.types.includes(FILES)) {
    return null;
  }
  event.preventDefault();
  return onFiles;
}

export function usePlainComposer(composing: Composing): PlainComposing {
  const { busy, field, images, onSend } = composing;
  const form = useRef<HTMLFormElement>(null);
  const [typed, setTyped] = useState(false);
  const attached = attachedOf(images);
  const onFiles = filesOf(images);
  const handleSubmit = useCallback(
    (event: Submitted) => {
      event.preventDefault();
      const shown = form.current;
      if (shown === null || busy) {
        return;
      }
      const text = textOf(new FormData(shown), field);
      if (text !== "" || attached) {
        onSend(text);
        shown.reset();
        setTyped(false);
      }
    },
    [attached, busy, field, onSend],
  );
  const handleDragOver = useCallback(
    (event: DragEvent) => {
      droppedOf(onFiles, event);
    },
    [onFiles],
  );
  const handleDrop = useCallback(
    (event: DragEvent) => {
      const dropped = droppedOf(onFiles, event);
      if (dropped !== null) {
        dropped([...event.dataTransfer.files]);
      }
    },
    [onFiles],
  );
  const ready = !busy && (typed || attached);
  return { form, handleDragOver, handleDrop, handleSubmit, handleTyped: setTyped, onFiles, ready };
}
