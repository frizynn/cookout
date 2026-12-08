import { PRIMARY_BUTTON } from "./button-look.ts";
import type { ReactNode } from "react";

interface LiveFormFootParts {
  readonly submit: string;
  readonly disabled: boolean;
}

export function LiveFormFoot(parts: LiveFormFootParts): ReactNode {
  return (
    <div className="sticky bottom-[-16px] z-10 -mx-[16px] mt-auto flex justify-end border-t bg-background/90 px-[16px] py-[12px] backdrop-blur-md max-md:bottom-[calc(-1*(env(safe-area-inset-bottom)+24px))] max-md:pb-[calc(env(safe-area-inset-bottom)+12px)]">
      <button className={`${PRIMARY_BUTTON} min-w-[96px]`} disabled={parts.disabled} type="submit">
        {parts.submit}
      </button>
    </div>
  );
}
