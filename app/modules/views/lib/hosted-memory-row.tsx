import { ActionRow } from "../../design-system/layout.tsx";
import type { HostedView } from "./use-hosted.ts";
import { IconActionButton } from "../../design-system/controls.tsx";
import type { ReactNode } from "react";
import { timeAgo } from "../../format/index.ts";
import { useCallback } from "react";

const TEXT = {
  bytes: (count: number) => `${String(count)} bytes`,
  changed: (when: string) => `changed ${when}`,
  delete: "Delete file",
  from: (who: string) => `shared by ${who}`,
  only: "only this bot reads it",
  open: "Open",
  question: (name: string) => `Delete ${name} from its memory?`,
  share: "Share with every bot",
  shared: "every bot reads it",
  unshare: "Keep it to this bot",
} as const;

const SEPARATOR = " · ";
const EMPTY = {} as const;

interface MemoryLine {
  readonly name: string;
  readonly title: string;
  readonly shared?: boolean;
  readonly bytes?: number;
  readonly changed?: string;
}

function sharedOf(file: MemoryLine): string {
  if (file.shared === true) {
    return TEXT.shared;
  }
  return TEXT.only;
}

function detailOf(file: MemoryLine, common: string | null): string {
  const parts = [file.name];
  if (common !== null) {
    parts.push(TEXT.from(common));
    return parts.join(SEPARATOR);
  }
  parts.push(sharedOf(file));
  if (typeof file.bytes === "number") {
    parts.push(TEXT.bytes(file.bytes));
  }
  if (typeof file.changed === "string") {
    parts.push(TEXT.changed(timeAgo(file.changed)));
  }
  return parts.join(SEPARATOR);
}

function shareLabel(shared: boolean): string {
  if (shared) {
    return TEXT.unshare;
  }
  return TEXT.share;
}

function shareValue(shared: boolean): string {
  if (shared) {
    return "no";
  }
  return "yes";
}

interface HostedMemoryRowProps {
  readonly view: HostedView;
  readonly file: MemoryLine;
  readonly common?: string;
}

export function HostedMemoryRow(props: HostedMemoryRowProps): ReactNode {
  const { file, view } = props;
  const { store } = view;
  const common = props.common ?? null;
  const target = file.name;
  const shared = file.shared === true;
  const handleOpen = useCallback(() => {
    store.read("memory", target);
  }, [store, target]);
  const handleShare = useCallback(() => {
    store.change({ action: "memory-share", fields: { shared: shareValue(shared) }, target });
  }, [shared, store, target]);
  const handleDelete = useCallback(() => {
    store.confirm({ change: { action: "memory-delete", fields: EMPTY, target }, question: TEXT.question(target) });
  }, [store, target]);
  return (
    <ActionRow detail={detailOf(file, common)} title={file.title || file.name}>
      <IconActionButton icon="open" label={TEXT.open} onClick={handleOpen} />
      {common === null && <IconActionButton icon="share" label={shareLabel(shared)} onClick={handleShare} />}
      {common === null && <IconActionButton icon="delete" label={TEXT.delete} onClick={handleDelete} />}
    </ActionRow>
  );
}
