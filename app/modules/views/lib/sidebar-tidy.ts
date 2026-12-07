import type { AgentTidying } from "../../layout/index.ts";
import type { IdentityName } from "../../sdk/index.ts";

interface TidyCalls {
  readonly deactivate: (name: IdentityName) => Promise<void>;
  readonly delete: (name: IdentityName) => Promise<void>;
}

interface Tidied {
  readonly calls: TidyCalls;
  readonly name: IdentityName;
  readonly action: AgentTidying["action"];
  readonly done: (tidying: null) => void;
}

function callOf(calls: TidyCalls, action: AgentTidying["action"]): (name: IdentityName) => Promise<void> {
  if (action === "delete") {
    return calls.delete;
  }
  return calls.deactivate;
}

async function tidyAfter(previous: Promise<unknown>, tidied: Tidied): Promise<void> {
  await Promise.allSettled([previous]);
  try {
    await callOf(tidied.calls, tidied.action)(tidied.name);
  } finally {
    tidied.done(null);
  }
}

function createTidier(): (tidied: Tidied) => void {
  let tidying: Promise<unknown> = Promise.resolve();
  return (tidied) => {
    tidying = tidyAfter(tidying, tidied);
  };
}

export { createTidier };
