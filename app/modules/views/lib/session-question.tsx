import { FormLine, FormRadios, FormToggle } from "../../design-system/layout.tsx";
import type { HostSessionQuestion } from "../../agent-sessions/host-session-asks.ts";
import type { ReactNode } from "react";

const TEXT = { none: "", own: "Or in your own words" } as const;

interface RadioChoice {
  readonly hint: string;
  readonly label: string;
  readonly value: string;
}

interface SessionQuestionProps {
  readonly question: HostSessionQuestion;
  readonly name: string;
}

function choicesOf(question: HostSessionQuestion): readonly RadioChoice[] {
  return question.options.map((option) => ({ hint: option.description, label: option.label, value: option.label }));
}

export function SessionQuestion(props: SessionQuestionProps): ReactNode {
  const { name, question } = props;
  return (
    <div className="flex flex-col gap-[8px]">
      {!question.multiple && <FormRadios choices={choicesOf(question)} label={question.question} name={name} />}
      {question.multiple && <p className="text-[14px] font-medium">{question.question}</p>}
      {question.multiple &&
        question.options.map((option, index) => (
          <FormToggle
            hint={option.description}
            key={option.label}
            label={option.label}
            name={`${name}-${String(index)}`}
            on={false}
          />
        ))}
      <FormLine label={TEXT.own} name={`${name}-own`} required={false} value={TEXT.none} />
    </div>
  );
}
