const SCOPES = [
  { label: "Sólo este bot", value: "agent" },
  { label: "Todos los bots", value: "agents" },
  { label: "Todos los bots y las sesiones", value: "host" },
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
