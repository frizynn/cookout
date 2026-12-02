import type { ChannelLayoutView } from "./use-channel-layout.ts";
import type { ReactNode } from "react";
import { SmallIcon } from "./small-icon.tsx";
import { useCallback } from "react";
import { withFolder } from "./channel-sections.ts";

const TEXT = { create: "New folder" } as const;

interface NewFolderButtonProps {
  readonly view: ChannelLayoutView;
}

export function NewFolderButton(props: NewFolderButtonProps): ReactNode {
  const { view } = props;
  const handleCreate = useCallback(() => {
    view.change(withFolder({ layout: view.layout, name: TEXT.create }));
  }, [view]);
  return (
    <button
      className="mt-1 flex items-center gap-2 rounded-[10px] px-[8px] py-[7px] text-[13px] text-muted-foreground hover:bg-hover hover:text-foreground max-md:min-h-11 max-md:text-[15px]"
      onClick={handleCreate}
      type="button"
    >
      <SmallIcon shape="plus" />
      {TEXT.create}
    </button>
  );
}
