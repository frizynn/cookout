const SCOPES = [
  { label: "Only this bot", value: "agent" },
  { label: "Every bot", value: "agents" },
  { label: "Every bot and the sessions", value: "host" },
] as const;

function scopeLabel(scope: string): string {
  for (const choice of SCOPES) {
    if (choice.value === scope) {
      return choice.label;
    }
  }
  return scope;
}

export { SCOPES, scopeLabel };
