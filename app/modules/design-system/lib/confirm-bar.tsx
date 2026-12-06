import type { ReactNode } from "react";

interface ConfirmBarParts {
  readonly question: string;
  readonly detail: string;
  readonly confirm: string;
  readonly cancel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export function ConfirmBar(parts: ConfirmBarParts): ReactNode {
  const handleConfirm = parts.onConfirm;
  const handleCancel = parts.onCancel;
  return (
    <div
      className="mx-auto mb-[8px] flex w-full max-w-[824px] flex-wrap items-center gap-[8px] rounded-[12px] border border-mention-bar/40 bg-mention-tint px-[12px] py-[10px] max-md:mx-[8px] max-md:w-auto"
      role="alertdialog"
      aria-label={parts.question}
    >
      <p className="min-w-0 flex-1 text-[13.5px]">
        <span className="font-medium">{parts.question}</span>{" "}
        <span className="break-words text-muted-foreground">{parts.detail}</span>
      </p>
      <button
        className="rounded-[8px] bg-foreground px-[12px] py-[6px] text-[13px] text-background"
        onClick={handleConfirm}
        type="button"
      >
        {parts.confirm}
      </button>
      <button className="rounded-[8px] border px-[12px] py-[6px] text-[13px]" onClick={handleCancel} type="button">
        {parts.cancel}
      </button>
    </div>
  );
}
