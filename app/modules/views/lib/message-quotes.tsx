import type { MessageId } from "../../sdk/index.ts";
import { QuotedMessage } from "./quoted-message.tsx";
import type { ReactNode } from "react";

interface MessageQuotesProps {
  readonly ids: readonly MessageId[];
  readonly me: string;
}

export function MessageQuotes(props: MessageQuotesProps): ReactNode {
  return props.ids.map((quoted) => <QuotedMessage id={quoted} key={quoted} me={props.me} />);
}
