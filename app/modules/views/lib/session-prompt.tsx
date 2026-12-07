import type { HostSessionPrompt, HostSessionQuestion } from "../../agent-sessions/host-session-asks.ts";
import type { HostSessionView } from "./use-host-session.ts";
import { PromptCard } from "../../design-system/layout.tsx";
import type { ReactNode } from "react";
import { SessionPromptDetail } from "./session-prompt-detail.tsx";
import { SessionQuestions } from "./session-questions.tsx";
import { useCallback } from "react";

const TEXT = {
  label: "The session is waiting on this",
  none: "",
  typed: (choice: string) => `Or write below instead: it answers “${choice}” with your words.`,
} as const;

const NONE = 0;
const NO_QUESTIONS: readonly HostSessionQuestion[] = [];

interface SessionPromptProps {
  readonly view: HostSessionView;
  readonly prompt: HostSessionPrompt;
}

function questionOf(prompt: HostSessionPrompt): string {
  if (typeof prompt.tool === "string" && prompt.kind === "permission") {
    return `${prompt.tool} · ${prompt.question}`;
  }
  return prompt.question;
}

function hintOf(prompt: HostSessionPrompt): string {
  if (typeof prompt.typed === "string") {
    return TEXT.typed(prompt.typed);
  }
  return TEXT.none;
}

export function SessionPrompt(props: SessionPromptProps): ReactNode {
  const { prompt, view } = props;
  const { store } = view;
  const { ref } = prompt;
  const handleChoose = useCallback(
    (choice: string) => {
      store.answer({ choice, kind: "answer", ...(typeof ref === "string" && { prompt: ref }) });
    },
    [ref, store],
  );
  const questions = prompt.questions ?? NO_QUESTIONS;
  if (questions.length > NONE) {
    return <SessionQuestions prompt={prompt} questions={questions} view={view} />;
  }
  return (
    <PromptCard
      choices={prompt.choices}
      hint={hintOf(prompt)}
      label={TEXT.label}
      onChoose={handleChoose}
      question={questionOf(prompt)}
    >
      <SessionPromptDetail me={view.me} prompt={prompt} />
    </PromptCard>
  );
}
