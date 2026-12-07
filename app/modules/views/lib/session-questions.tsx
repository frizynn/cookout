import type { HostSessionPrompt, HostSessionQuestion } from "../../agent-sessions/host-session-asks.ts";
import { OpenForm, PromptFrame } from "../../design-system/layout.tsx";
import type { HostSessionView } from "./use-host-session.ts";
import type { ReactNode } from "react";
import { SessionQuestion } from "./session-question.tsx";
import { useCallback } from "react";

const TEXT = { label: "The session asks you", none: "", send: "Answer", title: "It asks you" } as const;

interface SessionQuestionsProps {
  readonly view: HostSessionView;
  readonly prompt: HostSessionPrompt;
  readonly questions: readonly HostSessionQuestion[];
}

type Values = Readonly<Record<string, string>>;

function nameOf(at: number): string {
  return `q${String(at)}`;
}

function picksOf(questions: readonly HostSessionQuestion[], values: Values): readonly (readonly string[])[] {
  return questions.map((question, at) => {
    const own = values[`${nameOf(at)}-own`] ?? TEXT.none;
    if (own !== TEXT.none) {
      return [own];
    }
    if (question.multiple) {
      return question.options
        .filter((_option, index) => values[`${nameOf(at)}-${String(index)}`] === "yes")
        .map((option) => option.label);
    }
    return [values[nameOf(at)] ?? TEXT.none].filter((label) => label !== TEXT.none);
  });
}

export function SessionQuestions(props: SessionQuestionsProps): ReactNode {
  const { prompt, questions, view } = props;
  const { store } = view;
  const ref = prompt.ref ?? TEXT.none;
  const handleSubmit = useCallback(
    (values: Values) => {
      store.answer({ kind: "answer", picks: picksOf(questions, values), prompt: ref });
    },
    [ref, questions, store],
  );
  return (
    <PromptFrame label={TEXT.label} question={TEXT.title}>
      <OpenForm busy={false} label={TEXT.label} onSubmit={handleSubmit} submit={TEXT.send}>
        {questions.map((question, at) => (
          <SessionQuestion key={question.question} name={nameOf(at)} question={question} />
        ))}
      </OpenForm>
    </PromptFrame>
  );
}
