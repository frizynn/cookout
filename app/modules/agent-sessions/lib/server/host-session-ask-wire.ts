import type {
  AnswerHostSessionAskResponse,
  CollectHostSessionAsksResponse,
  HostSessionAnswer,
  HostSessionAsk,
} from "../../host-session-asks.ts";
import { HostedAnswerSchema, HostedAskSchema } from "./hosted-agent-wire.ts";
import { hostSessionAskRules, isHostSessionAskId, isHostSessionEntryId } from "../../host-session-asks.ts";
import { HostSessionIdSchema } from "./host-session-wire.ts";
import { IdentityNameSchema } from "./wire.ts";
import { Schema } from "effect";
import { hostSessionSentImageRules } from "../../host-session-images.ts";
import { hostTerminalMaxCells } from "../../host-terminals.ts";
import { matchesWire } from "../../../http/index.ts";

const LEAST = 1;
const NONE = 0;
const PICKS = 8;
const PERCENT = 100;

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

const CursorSchema = textOf(hostSessionAskRules.cursor);
const ChoiceSchema = textOf(hostSessionAskRules.choice);
const MessageSchema = textOf(hostSessionAskRules.message);
const EntryTextSchema = maybeEmptyOf(hostSessionAskRules.entry);
const ScreenSchema = maybeEmptyOf(hostSessionAskRules.screen);
const EntryIdSchema = CursorSchema.pipe(Schema.refine(isHostSessionEntryId, { identifier: "HostSessionEntryId" }));
const AskIdSchema = CursorSchema.pipe(Schema.refine(isHostSessionAskId, { identifier: "HostSessionAskId" }));
const OptionalCursor = Schema.optionalKey(CursorSchema);
const PathSchema = maybeEmptyOf(hostSessionAskRules.path);
const Clipped = Schema.optionalKey(Schema.Boolean);
const CountSchema = Schema.Int.check(Schema.isGreaterThanOrEqualTo(NONE));

const RefSchema = textOf(hostSessionAskRules.path);
const PartSchema = Schema.Int.check(Schema.isBetween({ maximum: hostSessionAskRules.imageParts, minimum: NONE }));
const ImageSchema = Schema.Struct({
  how: Schema.Literals(["seen", "made"]),
  name: ChoiceSchema,
  ref: RefSchema,
});
const ImagesSchema = Schema.Array(ImageSchema).check(Schema.isMaxLength(hostSessionAskRules.images));
const GalleryImageSchema = Schema.Struct({ ...ImageSchema.fields, entry: EntryIdSchema });

const SentImageSchema = Schema.Struct({
  data: textOf(hostSessionSentImageRules.data),
  type: Schema.Literals(["image/png", "image/jpeg", "image/gif", "image/webp"]),
});
const SentImagesSchema = Schema.Array(SentImageSchema).check(Schema.isMaxLength(hostSessionSentImageRules.count));

const PickSchema = Schema.Array(MessageSchema).check(Schema.isMaxLength(PICKS));

const askCases = [
  Schema.Struct({ before: OptionalCursor, kind: Schema.Literal("transcript") }),
  Schema.Struct({ kind: Schema.Literal("screen") }),
  Schema.Struct({
    images: Schema.optionalKey(SentImagesSchema),
    kind: Schema.Literal("message"),
    text: maybeEmptyOf(hostSessionAskRules.message),
  }),
  Schema.Struct({
    choice: ChoiceSchema,
    kind: Schema.Literal("answer"),
    prompt: Schema.optionalKey(ChoiceSchema),
    text: Schema.optionalKey(MessageSchema),
  }),
  Schema.Struct({
    kind: Schema.Literal("answer"),
    picks: Schema.Array(PickSchema).check(Schema.isMaxLength(PICKS)),
    prompt: ChoiceSchema,
  }),
  Schema.Struct({ agent: IdentityNameSchema, kind: Schema.Literal("register") }),
  Schema.Struct({ kind: Schema.Literal("templates") }),
  Schema.Struct({ kind: Schema.Literal("run"), task: Schema.optionalKey(MessageSchema), template: ChoiceSchema }),
  Schema.Struct({ kind: Schema.Literal("shell") }),
  Schema.Struct({ kind: Schema.Literal("folder"), path: PathSchema }),
  Schema.Struct({ kind: Schema.Literal("file"), path: PathSchema }),
  Schema.Struct({ kind: Schema.Literal("stop") }),
  Schema.Struct({ kind: Schema.Literal("images") }),
  Schema.Struct({ kind: Schema.Literal("image"), part: Schema.optionalKey(PartSchema), ref: RefSchema }),
] as const;

const HostSessionAskSchema = matchesWire<HostSessionAsk>()(Schema.Union([...askCases, HostedAskSchema]));

const HostSessionToolCallSchema = Schema.Struct({
  input: Schema.optionalKey(EntryTextSchema),
  name: EntryTextSchema,
  output: Schema.optionalKey(EntryTextSchema),
  status: Schema.optionalKey(Schema.Literals(["ok", "error"])),
  summary: EntryTextSchema,
});

const HostSessionEntrySchema = Schema.Struct({
  at: OptionalCursor,
  id: EntryIdSchema,
  images: Schema.optionalKey(ImagesSchema),
  role: Schema.Literals(["person", "agent", "tool", "note"]),
  text: EntryTextSchema,
  tool: Schema.optionalKey(HostSessionToolCallSchema),
});

const SettingSchema = Schema.optionalKey(textOf(hostSessionAskRules.setting));

const HostSessionSettingsSchema = Schema.Struct({
  effort: SettingSchema,
  model: SettingSchema,
  permissions: SettingSchema,
});

const PercentSchema = Schema.Int.check(Schema.isBetween({ maximum: PERCENT, minimum: NONE }));
const AtSchema = textOf(hostSessionAskRules.cursor);
const UsageSchema = Schema.Struct({ percent: PercentSchema, resetsAt: AtSchema });

const ContextSchema = Schema.Struct({ percent: PercentSchema, size: CountSchema, tokens: CountSchema });
const LimitsSchema = Schema.Struct({
  fiveHour: Schema.optionalKey(UsageSchema),
  sevenDay: Schema.optionalKey(UsageSchema),
});
const TaskSchema = Schema.Struct({ name: ChoiceSchema, task: ChoiceSchema });
const TasksSchema = Schema.Array(TaskSchema).check(Schema.isMaxLength(hostSessionAskRules.tasks));
const TurnSchema = Schema.Literals(["working", "background", "waiting", "idle"]);

const HostSessionStatusSchema = Schema.Struct({
  context: Schema.optionalKey(ContextSchema),
  goal: Schema.optionalKey(MessageSchema),
  limitedUntil: Schema.optionalKey(AtSchema),
  limits: Schema.optionalKey(LimitsSchema),
  tasks: Schema.optionalKey(TasksSchema),
  turn: Schema.optionalKey(TurnSchema),
  waitingFor: Schema.optionalKey(ChoiceSchema),
});

const FolderEntrySchema = Schema.Struct({
  bytes: Schema.optionalKey(CountSchema),
  folder: Schema.Boolean,
  name: ChoiceSchema,
});

const HostSessionQuestionSchema = Schema.Struct({
  header: EntryTextSchema,
  multiple: Schema.Boolean,
  options: Schema.Array(Schema.Struct({ description: EntryTextSchema, label: ChoiceSchema })).check(
    Schema.isMaxLength(PICKS),
  ),
  question: EntryTextSchema,
});

const QuestionsSchema = Schema.Array(HostSessionQuestionSchema).check(Schema.isMaxLength(PICKS));

const HostSessionPromptSchema = Schema.Struct({
  choices: Schema.Array(ChoiceSchema),
  detail: Schema.optionalKey(EntryTextSchema),
  kind: Schema.optionalKey(Schema.Literals(["permission", "question", "plan", "other"])),
  question: EntryTextSchema,
  questions: Schema.optionalKey(QuestionsSchema),
  ref: Schema.optionalKey(ChoiceSchema),
  tool: Schema.optionalKey(ChoiceSchema),
  typed: Schema.optionalKey(ChoiceSchema),
});

const EntriesSchema = Schema.Array(HostSessionEntrySchema).check(Schema.isMaxLength(hostSessionAskRules.entries));

const answerCases = [
  Schema.Struct({
    before: OptionalCursor,
    entries: EntriesSchema,
    kind: Schema.Literal("transcript"),
    settings: Schema.optionalKey(HostSessionSettingsSchema),
    status: Schema.optionalKey(HostSessionStatusSchema),
    waiting: Schema.optionalKey(HostSessionPromptSchema),
  }),
  Schema.Struct({ kind: Schema.Literal("screen"), text: ScreenSchema }),
  Schema.Struct({ kind: Schema.Literal("done") }),
  Schema.Struct({ kind: Schema.Literal("refused"), reason: ChoiceSchema }),
  Schema.Struct({
    kind: Schema.Literal("templates"),
    templates: Schema.Array(Schema.Struct({ description: EntryTextSchema, name: ChoiceSchema })).check(
      Schema.isMaxLength(hostSessionAskRules.templates),
    ),
  }),
  Schema.Struct({ kind: Schema.Literal("started"), session: HostSessionIdSchema }),
  Schema.Struct({
    clipped: Clipped,
    entries: Schema.Array(FolderEntrySchema).check(Schema.isMaxLength(hostSessionAskRules.folderEntries)),
    kind: Schema.Literal("folder"),
    path: PathSchema,
  }),
  Schema.Struct({ clipped: Clipped, kind: Schema.Literal("file"), path: PathSchema, text: ScreenSchema }),
  Schema.Struct({
    images: Schema.Array(GalleryImageSchema).check(Schema.isMaxLength(hostSessionAskRules.gallery)),
    kind: Schema.Literal("images"),
  }),
  Schema.Struct({
    data: maybeEmptyOf(hostSessionAskRules.imagePart),
    kind: Schema.Literal("image"),
    mime: Schema.Literals(["image/png", "image/jpeg", "image/gif", "image/webp"]),
    part: PartSchema,
    parts: PartSchema,
    ref: RefSchema,
  }),
] as const;

const HostSessionAnswerSchema = matchesWire<HostSessionAnswer>()(Schema.Union([...answerCases, HostedAnswerSchema]));

const HostSessionWakeSchema = Schema.Struct({
  channel: Schema.String,
  kind: Schema.Literal("wake"),
  message: Schema.String,
  text: Schema.String,
});

const CellsSchema = Schema.Int.check(Schema.isBetween({ maximum: hostTerminalMaxCells, minimum: LEAST }));

const HostTerminalAttachSchema = Schema.Struct({
  cols: CellsSchema,
  kind: Schema.Literal("attach"),
  rows: CellsSchema,
  stream: AskIdSchema,
});

const CellsFromStringSchema = Schema.FiniteFromString.pipe(Schema.decodeTo(CellsSchema));

const HostTerminalSizeQuerySchema = Schema.Struct({ cols: CellsFromStringSchema, rows: CellsFromStringSchema });

const CollectedAskSchema = Schema.Struct({
  ask: Schema.Union([HostSessionAskSchema, HostSessionWakeSchema, HostTerminalAttachSchema]),
  from: IdentityNameSchema,
  fromName: Schema.String,
  id: AskIdSchema,
  session: HostSessionIdSchema,
});

const CollectHostSessionAsksResponseSchema = matchesWire<CollectHostSessionAsksResponse>()(
  Schema.Struct({ asks: Schema.Array(CollectedAskSchema) }),
);

const AnswerHostSessionAskResponseSchema = matchesWire<AnswerHostSessionAskResponse>()(
  Schema.Struct({ answered: Schema.Boolean }),
);

const hostSessionAskResponseSchemas = {
  AnswerHostSessionAskResponse: AnswerHostSessionAskResponseSchema,
  CollectHostSessionAsksResponse: CollectHostSessionAsksResponseSchema,
  HostSessionAnswer: HostSessionAnswerSchema,
};

export {
  AnswerHostSessionAskResponseSchema,
  CollectHostSessionAsksResponseSchema,
  HostSessionAnswerSchema,
  HostSessionAskSchema,
  HostTerminalSizeQuerySchema,
  hostSessionAskResponseSchemas,
};
