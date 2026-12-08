import { createContext, useContext } from "react";

type LiveValues = Readonly<Record<string, string>>;

const NO_VALUES: LiveValues = {};

const LiveFormValues = createContext<LiveValues>(NO_VALUES);

function valuesOfData(data: Readonly<FormData>): LiveValues {
  const values: Record<string, string> = {};
  for (const [name, value] of data) {
    if (typeof value === "string") {
      values[name] = value.trim();
    }
  }
  return values;
}

interface Compared {
  readonly one: LiveValues;
  readonly other: LiveValues;
}

function sameValues({ one, other }: Compared): boolean {
  const names = new Set([...Object.keys(one), ...Object.keys(other)]);
  return [...names].every((name) => one[name] === other[name]);
}

function useLiveValues(): LiveValues {
  return useContext(LiveFormValues);
}

export { LiveFormValues, type LiveValues, NO_VALUES, sameValues, useLiveValues, valuesOfData };
