import type { Identity } from "../../sdk/index.ts";
import { handledCommands } from "../../identities/client.ts";

const TEXT = {
  admin: "admin",
  agent: "agent",
  handlerFor: "Handler for /",
} as const;

export function tagsOf(identity: Identity): readonly string[] {
  const tags: string[] = [];
  if (identity.kind === "agent") {
    tags.push(TEXT.agent);
  }
  if (identity.admin) {
    tags.push(TEXT.admin);
  }
  for (const command of handledCommands(identity)) {
    tags.push(`${TEXT.handlerFor}${command}`);
  }
  return tags;
}
