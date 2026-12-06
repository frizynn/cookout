import { InfoContent } from "./info-content.tsx";
import { InfoTrigger } from "./info-trigger.tsx";
import type { ReactNode } from "react";
import { Root } from "@radix-ui/react-popover";

interface InfoButtonParts {
  readonly label: string;
  readonly text: string;
}

export function InfoButton(parts: InfoButtonParts): ReactNode {
  return (
    <Root>
      <InfoTrigger label={parts.label} />
      <InfoContent text={parts.text} />
    </Root>
  );
}
