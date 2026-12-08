import type { HostedPending } from "../../agent-sessions/hosted-agents.ts";
import type { HostedView } from "./use-hosted.ts";
import { PromptCard } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { useCallback } from "react";

const TEXT = {
  label: "Waits for your yes",
  no: "No",
  question: (text: string) => `Waits for your yes: ${text}`,
  yes: "Yes",
} as const;
const CHOICES = [TEXT.yes, TEXT.no] as const;

interface HostedPendingCardProps {
  readonly view: HostedView;
  readonly pending: HostedPending;
}

function answerOf(choice: string): string {
  if (choice === TEXT.yes) {
    return "yes";
  }
  return "no";
}

export function HostedPendingCard(props: HostedPendingCardProps): ReactNode {
  const { pending, view } = props;
  const { store } = view;
  const target = pending.ref;
  const handleChoose = useCallback(
    (choice: string) => {
      store.change({ action: "answer", fields: { answer: answerOf(choice) }, target });
    },
    [store, target],
  );
  return (
    <PromptCard
      choices={CHOICES}
      hint=""
      label={TEXT.label}
      onChoose={handleChoose}
      question={TEXT.question(pending.text)}
    />
  );
}
