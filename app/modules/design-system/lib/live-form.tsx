import { LiveFormValues, NO_VALUES, sameValues, valuesOfData } from "./live-form-values.ts";
import type { ReactNode, SubmitEvent } from "react";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { LiveFormFoot } from "./live-form-foot.tsx";
import type { LiveValues } from "./live-form-values.ts";

interface LiveFormParts {
  readonly label: string;
  readonly submit: string;
  readonly busy: boolean;
  readonly fresh?: boolean;
  readonly onSubmit: (values: LiveValues) => void;
  readonly children: ReactNode;
}

type Submitted = Readonly<Pick<SubmitEvent<HTMLFormElement>, "preventDefault">>;

function changedOf(initial: LiveValues | null, values: LiveValues): boolean {
  if (initial === null) {
    return false;
  }
  return !sameValues({ one: values, other: initial });
}

export function LiveForm(parts: LiveFormParts): ReactNode {
  const { onSubmit } = parts;
  const form = useRef<HTMLFormElement>(null);
  const [initial, setInitial] = useState<LiveValues | null>(null);
  const [values, setValues] = useState<LiveValues>(NO_VALUES);
  useLayoutEffect(() => {
    if (form.current !== null) {
      const first = valuesOfData(new FormData(form.current));
      setInitial(first);
      setValues(first);
    }
  }, []);
  const handleChange = useCallback(() => {
    if (form.current !== null) {
      setValues(valuesOfData(new FormData(form.current)));
    }
  }, []);
  const handleSubmit = useCallback(
    (event: Submitted) => {
      event.preventDefault();
      if (form.current !== null) {
        onSubmit(valuesOfData(new FormData(form.current)));
      }
    },
    [onSubmit],
  );
  const changed = parts.fresh === true || changedOf(initial, values);
  return (
    <form
      aria-label={parts.label}
      className="flex min-h-full flex-1 flex-col gap-[16px]"
      onChange={handleChange}
      onInput={handleChange}
      onSubmit={handleSubmit}
      ref={form}
    >
      <LiveFormValues value={values}>{parts.children}</LiveFormValues>
      <LiveFormFoot disabled={parts.busy || !changed} submit={parts.submit} />
    </form>
  );
}
