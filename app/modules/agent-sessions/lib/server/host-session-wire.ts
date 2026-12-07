import { HostSchema, IdentityNameSchema, SessionUrlSchema } from "./wire.ts";
import type { HostSessionsEvent, ListedHostSession } from "../../../presence/index.ts";
import type { ListHostSessionsResponse, ReportHostSessionsResponse } from "../../host-sessions.ts";
import { hostSessionRules, hostSessionStates, isHostSessionId } from "../../host-sessions.ts";
import { IsoTimeSchema } from "../../../time/server.ts";
import { Schema } from "effect";
import { hostedFields } from "./hosted-agent-wire.ts";
import { matchesWire } from "../../../http/index.ts";

const LEAST = 1;

function textOf(longest: number): Schema.String {
  return Schema.String.check(
    Schema.isBetweenLength(LEAST, longest, { message: `Use 1-${String(longest)} characters.` }).abort(),
  );
}

const HostSessionIdSchema = textOf(hostSessionRules.id).pipe(
  Schema.refine(isHostSessionId, { identifier: "HostSessionId" }),
);

const hostSessionFields = {
  ...hostedFields,
  agent: Schema.optionalKey(IdentityNameSchema),
  background: Schema.optionalKey(
    Schema.Int.check(Schema.isBetween({ maximum: hostSessionRules.background, minimum: LEAST })),
  ),
  folder: Schema.optionalKey(textOf(hostSessionRules.folder)),
  group: Schema.optionalKey(textOf(hostSessionRules.group)),
  id: HostSessionIdSchema,
  name: textOf(hostSessionRules.name),
  owner: Schema.optionalKey(IdentityNameSchema),
  sessionUrl: Schema.optionalKey(SessionUrlSchema),
  state: Schema.Literals(hostSessionStates),
};

const HostSessionSchema = Schema.Struct(hostSessionFields);

const ReportHostSessionsRequestSchema = Schema.Struct({
  sessions: Schema.Array(HostSessionSchema).check(Schema.isMaxLength(hostSessionRules.sessions)),
});

const ReportHostSessionsResponseSchema = matchesWire<ReportHostSessionsResponse>()(
  Schema.Struct({ expiresAt: IsoTimeSchema, host: HostSchema, sessions: Schema.Int }),
);

const ListedHostSessionSchema = matchesWire<ListedHostSession>()(
  Schema.Struct({ ...hostSessionFields, host: HostSchema, reportedAt: IsoTimeSchema, reportedBy: IdentityNameSchema }),
);

const ListHostSessionsResponseSchema = matchesWire<ListHostSessionsResponse>()(
  Schema.Struct({ hostSessions: Schema.Array(ListedHostSessionSchema) }),
);

const HostSessionsEventSchema = matchesWire<HostSessionsEvent>()(
  Schema.Struct({ hostSessions: Schema.Array(ListedHostSessionSchema), type: Schema.Literal("host-sessions") }),
);

const hostSessionEventSchemas = { HostSessionsEvent: HostSessionsEventSchema };

const hostSessionResponseSchemas = {
  ListHostSessionsResponse: ListHostSessionsResponseSchema,
  ReportHostSessionsResponse: ReportHostSessionsResponseSchema,
};

export {
  HostSessionIdSchema,
  HostSessionsEventSchema,
  hostSessionEventSchemas,
  hostSessionResponseSchemas,
  ListHostSessionsResponseSchema,
  ReportHostSessionsRequestSchema,
  ReportHostSessionsResponseSchema,
};
