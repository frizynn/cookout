import type { ReactNode } from "react";
import { Trigger } from "@radix-ui/react-popover";

interface FootPopoverTriggerParts {
  readonly label: string;
  readonly children: ReactNode;
}

export function FootPopoverTrigger(parts: FootPopoverTriggerParts): ReactNode {
  return (
    <Trigger asChild>
      <button
        aria-label={parts.label}
        className="inline-flex h-[22px] max-w-full shrink-0 items-center gap-[5px] rounded-[6px] bg-muted px-[8px] text-[12px] text-muted-foreground tabular-nums transition-[background-color,color,scale] duration-150 ease-out hover:bg-hover hover:text-foreground active:scale-[0.96] data-[state=open]:bg-hover data-[state=open]:text-foreground max-md:h-[30px]"
        title={parts.label}
        type="button"
      >
        {parts.children}
      </button>
    </Trigger>
  );
}
