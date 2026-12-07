import type { Identity } from "../../sdk/index.ts";

interface TransferChoice {
  readonly value: string;
  readonly label: string;
}

function ownerOf(agent: Identity): string | null {
  if (agent.kind === "agent") {
    return agent.owner;
  }
  return null;
}

function labelOf(person: Identity): string {
  if (typeof person.displayName === "string") {
    return `${person.displayName} (@${person.name})`;
  }
  return `@${person.name}`;
}

function heirsOf({
  agent,
  listed,
}: {
  readonly agent: Identity;
  readonly listed: readonly Identity[];
}): readonly TransferChoice[] {
  const owner = ownerOf(agent);
  return listed
    .filter((each) => each.kind === "human" && each.deactivated !== true && each.name !== owner)
    .map((each): TransferChoice => ({ label: labelOf(each), value: String(each.name) }))
    .toSorted((one, other) => one.label.localeCompare(other.label));
}

export { heirsOf, ownerOf };
