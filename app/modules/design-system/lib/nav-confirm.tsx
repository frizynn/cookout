import type { ReactNode } from "react";

interface NavConfirmParts {
  readonly question: string;
  readonly detail: string;
  readonly confirm: string;
  readonly cancel: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export function NavConfirm(parts: NavConfirmParts): ReactNode {
  const handleConfirm = parts.onConfirm;
  const handleCancel = parts.onCancel;
  return (
    <div
      className="mx-[2px] mt-[6px] flex flex-col gap-[6px] rounded-[10px] border border-mention-bar/40 bg-mention-tint px-[10px] py-[9px] text-[12.5px]"
      role="alertdialog"
    >
      <p className="font-medium text-foreground">{parts.question}</p>
      <p className="leading-[1.4] text-muted-foreground">{parts.detail}</p>
      <div className="flex gap-[6px]">
        <button
          className="rounded-[7px] bg-destructive px-[10px] py-[5px] font-medium text-white max-md:min-h-[44px]"
          onClick={handleConfirm}
          type="button"
        >
          {parts.confirm}
        </button>
        <button
          className="rounded-[7px] border bg-background px-[10px] py-[5px] max-md:min-h-[44px]"
          onClick={handleCancel}
          type="button"
        >
          {parts.cancel}
        </button>
      </div>
    </div>
  );
}
