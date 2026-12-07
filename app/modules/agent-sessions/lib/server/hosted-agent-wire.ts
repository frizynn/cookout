import type { HostedAnswer, HostedAsk } from "../../hosted-agents.ts";
import { Record, Schema } from "effect";
import { hostedActions, hostedRules } from "../../hosted-agents.ts";
import { matchesWire } from "../../../http/index.ts";

const LEAST = 1;
const NONE = 0;

function textOf(longest: number): Schema.String {
  return Schema.String.check(
    Schema.isBetweenLength(LEAST, longest, { message: `Use 1-${String(longest)} characters.` }).abort(),
  );
}

function maybeEmptyOf(longest: number): Schema.String {
  return Schema.String.check(
    Schema.isBetweenLength(NONE, longest, { message: `Use at most ${String(longest)} characters.` }).abort(),
  );
}

const Line = maybeEmptyOf(hostedRules.line);
const Name = textOf(hostedRules.line);
const OptionalLine = Schema.optionalKey(Line);

const ChoiceSchema = Schema.Struct({ label: Line, value: Line });

const SettingsSchema = Schema.Struct({
  avatar: Schema.optionalKey(maybeEmptyOf(hostedRules.avatar)),
  description: Line,
  mode: OptionalLine,
  modeChoices: Schema.optionalKey(Schema.Array(ChoiceSchema)),
  name: Name,
  owner: OptionalLine,
  paused: Schema.Boolean,
  replies: Line,
  replyChoices: Schema.Array(ChoiceSchema),
  team: Schema.Boolean,
});

const TaskSchema = Schema.Struct({
  active: Schema.Boolean,
  does: Line,
  failures: Schema.Int,
  last: OptionalLine,
  name: Name,
  problem: OptionalLine,
  until: OptionalLine,
  when: Line,
});

const MemoryFileSchema = Schema.Struct({
  bytes: Schema.Int,
  changed: OptionalLine,
  name: Name,
  shared: Schema.Boolean,
  title: Line,
});

const CommonFileSchema = Schema.Struct({ from: Line, name: Name, title: Line });

const MemorySchema = Schema.Struct({
  common: Schema.Array(CommonFileSchema),
  files: Schema.Array(MemoryFileSchema),
});

const SkillSchema = Schema.Struct({ description: OptionalLine, slug: Name, title: Line });

const OwnSkillSchema = Schema.Struct({
  description: OptionalLine,
  scope: Schema.Literals(["agent", "agents", "host"]),
  slug: Name,
  title: Line,
});

const ToolSchema = Schema.Struct({ name: Name, title: Line, writes: Schema.Boolean });

const AvatarSchema = Schema.Struct({ name: Name, url: maybeEmptyOf(hostedRules.avatar) });

const Missing = Schema.Literals(["memory", "skills", "permissions"]);

const SkillsSchema = Schema.Struct({
  available: Schema.Array(SkillSchema),
  own: Schema.Array(OwnSkillSchema),
  using: Schema.Array(SkillSchema),
});

const PermissionsSchema = Schema.Struct({
  computer: Line,
  computerChoices: Schema.Array(ChoiceSchema),
  level: Schema.Literals(["read", "ask", "act"]),
  toolChoices: Schema.Array(ToolSchema),
  tools: Schema.Array(Name),
});

const ActivitySchema = Schema.Struct({
  at: Line,
  by: OptionalLine,
  kind: Schema.Literals(["change", "auto", "run", "chat", "sent", "refused"]),
  ref: Name,
  text: Line,
  undoable: Schema.Boolean,
});

const UsageSchema = Schema.Struct({ cost: OptionalLine, days: Schema.Array(Schema.Int), runs: Schema.Int });

const ConversationSchema = Schema.Struct({ last: OptionalLine, messages: Schema.Int, with: Name });

const PendingSchema = Schema.Struct({ at: Line, ref: Name, text: Line });

const HostedPageSchema = Schema.Struct({
  activity: Schema.optionalKey(Schema.Array(ActivitySchema)),
  answers: OptionalLine,
  avatars: Schema.optionalKey(Schema.Array(AvatarSchema)),
  conversations: Schema.optionalKey(Schema.Array(ConversationSchema)),
  memory: Schema.optionalKey(MemorySchema),
  missing: Schema.optionalKey(Schema.Array(Missing)),
  notices: OptionalLine,
  pending: Schema.optionalKey(Schema.Array(PendingSchema)),
  permissions: Schema.optionalKey(PermissionsSchema),
  settings: SettingsSchema,
  skills: Schema.optionalKey(SkillsSchema),
  tasks: Schema.optionalKey(Schema.Array(TaskSchema)),
  timeZone: OptionalLine,
  usage: Schema.optionalKey(UsageSchema),
});

const FieldsSchema = Schema.Record(textOf(hostedRules.fieldName), maybeEmptyOf(hostedRules.field)).check(
  Schema.makeFilter((fields: Readonly<Record<string, string>>) => Record.keys(fields).length <= hostedRules.fields, {
    message: `Send at most ${String(hostedRules.fields)} fields.`,
  }),
);

const hostedAskCases = [
  Schema.Struct({ kind: Schema.Literal("page") }),
  Schema.Struct({ file: Name, kind: Schema.Literal("read"), of: Schema.Literals(["memory", "skill"]) }),
  Schema.Struct({
    action: Schema.Literals(hostedActions),
    fields: FieldsSchema,
    kind: Schema.Literal("change"),
    target: Schema.optionalKey(Name),
  }),
] as const;

const hostedAnswerCases = [
  Schema.Struct({ kind: Schema.Literal("page"), page: HostedPageSchema }),
  Schema.Struct({ kind: Schema.Literal("text"), text: maybeEmptyOf(hostedRules.text), version: OptionalLine }),
  Schema.Struct({ kind: Schema.Literal("conflict"), reason: textOf(hostedRules.reason), version: Line }),
] as const;

const HostedAskSchema = matchesWire<HostedAsk>()(Schema.Union(hostedAskCases));

const HostedAnswerSchema = matchesWire<HostedAnswer>()(Schema.Union(hostedAnswerCases));

const hostedFields = {
  avatar: Schema.optionalKey(maybeEmptyOf(hostedRules.avatar)),
  description: Schema.optionalKey(maybeEmptyOf(hostedRules.description)),
  kind: Schema.optionalKey(Schema.Literals(["hosted", "maker"])),
  notices: Schema.optionalKey(maybeEmptyOf(hostedRules.description)),
  paused: Schema.optionalKey(Schema.Boolean),
  posted: Schema.optionalKey(maybeEmptyOf(hostedRules.line)),
  team: Schema.optionalKey(Schema.Boolean),
};

export { HostedAnswerSchema, HostedAskSchema, hostedFields };
