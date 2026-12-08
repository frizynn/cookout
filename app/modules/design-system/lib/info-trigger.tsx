import { InfoIcon } from "./info-icon.tsx";
import type { ReactNode } from "react";
import { Trigger } from "@radix-ui/react-popover";

interface InfoTriggerParts {
  readonly label: string;
}

export function InfoTrigger(parts: InfoTriggerParts): ReactNode {
  return (
    <Trigger asChild>
      <button
        aria-label={parts.label}
        data-info-trigger=""
        className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-hover hover:text-foreground data-[state=open]:text-foreground max-md:size-8"
        title={parts.label}
        type="button"
      >
        <InfoIcon />
      </button>
    </Trigger>
  );
}
