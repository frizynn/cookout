import type { MessageId } from "../../sdk/index.ts";
import type { ReactNode } from "react";
import { useQuote } from "./use-quote.ts";

interface CardedLinkProps {
  readonly id: MessageId;
  readonly children: ReactNode;
}

export function CardedLink(props: CardedLinkProps): ReactNode {
  const quoted = useQuote(props.id);
  if (typeof quoted === "object" && quoted !== null) {
    return null;
  }
  return props.children;
}
