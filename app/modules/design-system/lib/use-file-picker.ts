import type { ChangeEvent, RefObject } from "react";
import { useCallback, useRef } from "react";

interface FilePicker {
  readonly picker: RefObject<HTMLInputElement | null>;
  readonly handleClick: () => void;
  readonly handlePicked: (event: ChangeEvent<HTMLInputElement>) => void;
}

export function useFilePicker(onFiles: (files: readonly File[]) => void): FilePicker {
  const picker = useRef<HTMLInputElement>(null);
  const handleClick = useCallback(() => {
    if (picker.current !== null) {
      picker.current.click();
    }
  }, []);
  const handlePicked = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.currentTarget;
      onFiles([...(input.files ?? [])]);
      input.value = "";
    },
    [onFiles],
  );
  return { handleClick, handlePicked, picker };
}
