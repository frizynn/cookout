import { Alert } from "../../design-system/content.tsx";
import { ConfirmBar } from "../../design-system/layout.tsx";
import type { HostedView } from "./use-hosted.ts";
import type { ReactNode } from "react";

const TEXT = { cancel: "Cancel", confirm: "Yes, do it", loading: "Asking its host…" } as const;

interface HostedNoticesProps {
  readonly view: HostedView;
}

export function HostedNotices(props: HostedNoticesProps): ReactNode {
  const { state, store } = props.view;
  const handleConfirm = store.confirmed;
  const handleCancel = store.cancel;
  return (
    <>
      {!state.loaded && <p className="text-[13px] text-faint">{TEXT.loading}</p>}
      {state.refusal !== null && <Alert>{state.refusal.message}</Alert>}
      {state.changeRefusal !== null && <Alert>{state.changeRefusal.message}</Alert>}
      {state.confirming !== null && (
        <ConfirmBar
          cancel={TEXT.cancel}
          confirm={TEXT.confirm}
          detail=""
          onCancel={handleCancel}
          onConfirm={handleConfirm}
          question={state.confirming.question}
        />
      )}
    </>
  );
}
