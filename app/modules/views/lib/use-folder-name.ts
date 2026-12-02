import type { ChangeEvent, KeyboardEvent } from "react";
import { useCallback, useState } from "react";
import type { ChannelFolder } from "../../channels/index.ts";
import type { ChannelLayoutView } from "./use-channel-layout.ts";
import { renamed } from "./channel-sections.ts";

interface FolderNaming {
  readonly folder: ChannelFolder;
  readonly view: ChannelLayoutView;
}

type Focusable = Readonly<Pick<HTMLInputElement, "focus">>;

interface FolderName {
  readonly name: string;
  readonly change: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly keep: () => void;
  readonly key: (event: KeyboardEvent<HTMLInputElement>) => void;
}

function useFolderName({ folder, view }: FolderNaming): FolderName {
  const [name, setName] = useState(folder.name);
  const change = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setName(event.currentTarget.value);
  }, []);
  const keep = useCallback(() => {
    const wanted = name.trim();
    if (wanted !== "" && wanted !== folder.name) {
      view.change(renamed({ folder: folder.id, layout: view.layout, name: wanted }));
    }
    view.rename(null);
  }, [folder, name, view]);
  const key = useCallback((event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.currentTarget.blur();
    }
  }, []);
  return { change, keep, key, name };
}

function useFocusedField(focused: boolean): (element: Focusable | null) => void {
  return useCallback(
    (element: Focusable | null) => {
      if (focused && element !== null) {
        element.focus();
      }
    },
    [focused],
  );
}

export { useFocusedField, useFolderName };
