import type { HostedTool } from "../../agent-sessions/hosted-agents.ts";

interface PermissionSummary {
  readonly alone: number;
  readonly asks: number;
  readonly never: number;
}

type Outcome = keyof PermissionSummary;

const TOOL = "tool:";
const ONE = 1;

function writeOutcome(level: string): Outcome {
  if (level === "act") {
    return "alone";
  }
  if (level === "ask") {
    return "asks";
  }
  return "never";
}

interface Judged {
  readonly tool: HostedTool;
  readonly values: Readonly<Record<string, string>>;
}

function outcomeOf({ tool, values }: Judged): Outcome {
  if (values[`${TOOL}${tool.name}`] !== "yes") {
    return "never";
  }
  if (!tool.writes) {
    return "alone";
  }
  return writeOutcome(values["level"] ?? "");
}

interface Summarized {
  readonly tools: readonly HostedTool[];
  readonly values: Readonly<Record<string, string>>;
}

function permissionSummary({ tools, values }: Summarized): PermissionSummary {
  const counts = { alone: 0, asks: 0, never: 0 };
  for (const tool of tools) {
    counts[outcomeOf({ tool, values })] += ONE;
  }
  return counts;
}

export { TOOL, permissionSummary };
