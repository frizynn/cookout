import { ConfirmDialog } from "../../design-system/controls.tsx";
import type { PublicId } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import type { SessionList } from "../../board/index.ts";
import { revokeBodyOf } from "./revoke-body.ts";
import { useSyncExternalStore } from "react";

const TEXT = { confirm: "Revoke sessions", title: "Revoke these sessions?" } as const;

interface RevokeConfirmProps {
  readonly open: boolean;
  readonly live: readonly PublicId[];
  readonly sessionList: SessionList;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export function RevokeConfirm(props: RevokeConfirmProps): ReactNode {
  const { sessionList } = props;
  const { sessions } = useSyncExternalStore(sessionList.subscribe, sessionList.snapshot);
  const handleCancel = props.onCancel;
  const handleConfirm = props.onConfirm;
  return (
    <ConfirmDialog
      body={revokeBodyOf({ live: props.live, sessions })}
      confirm={TEXT.confirm}
      destructive
      error={null}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      open={props.open}
      pending={false}
      returnTo={null}
      title={TEXT.title}
    />
  );
}
