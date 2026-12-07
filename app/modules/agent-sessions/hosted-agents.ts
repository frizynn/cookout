/**
 * Hosted agents, on the wire: agents a host runs on its own, outside the board (such as a team's scheduled helpers),
 * that it reports as host sessions of kind `hosted`, with a picture, a description, whether the whole team sees them and
 * whether they are paused. A viewer who may see one chats with it through the session's transcript and messages; its
 * page (`page` ask) and its changes (`change` ask) go to the host, which decides who may do what: the board only
 * carries them, signed with the viewer's name. A host's session of kind `maker` is where a new one is made; it is never
 * listed as a hosted agent.
 */

/** What a reported session is: a hosted agent the host runs, or the host's place to make one. */
export type HostSessionKind = "hosted" | "maker";

/** One choice of a list, such as a place a hosted agent answers in: what is sent, and what a person reads. */
export interface HostedChoice {
  readonly value: string;
  readonly label: string;
}

/** A picture of the host's library, by name, with its link. */
export interface HostedAvatar {
  readonly name: string;
  readonly url: string;
}

/** What a hosted agent is and where it answers, as its owner edits it. */
export interface HostedSettings {
  readonly name: string;
  readonly description: string;
  readonly avatar?: string;
  /** Its owner's name, as the host shows it. */
  readonly owner?: string;
  readonly team: boolean;
  readonly paused: boolean;
  /** Where it answers: one of `replyChoices`' values. */
  readonly replies: string;
  readonly replyChoices: readonly HostedChoice[];
  /** How it answers where `replies` names a channel of this board: one of `modeChoices`' values. */
  readonly mode?: string;
  readonly modeChoices?: readonly HostedChoice[];
}

/** A scheduled task of a hosted agent, read as a sentence: when, what it does, until when, and how its last run went. */
export interface HostedTask {
  readonly name: string;
  readonly when: string;
  readonly does: string;
  readonly until?: string;
  readonly active: boolean;
  readonly failures: number;
  readonly last?: string;
  /** Why it keeps failing, when it does. */
  readonly problem?: string;
}

/** A file of a hosted agent's memory, and whether the other hosted agents read it. */
export interface HostedMemoryFile {
  readonly name: string;
  readonly title: string;
  readonly shared: boolean;
  readonly bytes: number;
  readonly changed?: string;
}

/** A file of the memory every hosted agent reads, and the hosted agent that shared it. */
export interface HostedCommonFile {
  readonly name: string;
  readonly title: string;
  readonly from: string;
}

/** A hosted agent's memory: its own files and the common ones. */
export interface HostedMemory {
  readonly files: readonly HostedMemoryFile[];
  readonly common: readonly HostedCommonFile[];
}

/** A skill, by slug. */
export interface HostedSkill {
  readonly slug: string;
  readonly title: string;
  readonly description?: string;
}

/** Who else has a skill a hosted agent made: only this hosted agent, every hosted agent, or every session of the host too. */
export type HostedSkillScope = "agent" | "agents" | "host";

/** A skill a hosted agent made, and who else has it. */
export interface HostedOwnSkill extends HostedSkill {
  readonly scope: HostedSkillScope;
}

/** A hosted agent's skills: the host's it uses, its own, and the host's it could add. */
export interface HostedSkills {
  readonly using: readonly HostedSkill[];
  readonly own: readonly HostedOwnSkill[];
  readonly available: readonly HostedSkill[];
}

/** How much a hosted agent does alone: only reads, asks its owner before acting, or acts alone. */
export type HostedLevel = "read" | "ask" | "act";

/** A tool a hosted agent may be given, and whether it writes. */
export interface HostedTool {
  readonly name: string;
  readonly title: string;
  readonly writes: boolean;
}

/** What a hosted agent may do: its level, its tools and its computer. */
export interface HostedPermissions {
  readonly level: HostedLevel;
  readonly tools: readonly string[];
  readonly toolChoices: readonly HostedTool[];
  readonly computer: string;
  readonly computerChoices: readonly HostedChoice[];
}

/**
 * What a line of a hosted agent's activity is: a change a person or another agent made to it, one its host made on its
 * own (`auto`, such as a task that ran once turning off), a run of a scheduled task, a run that answered a conversation
 * (`chat`), a message it sent, or one its host refused.
 */
export type HostedActivityKind = "change" | "auto" | "run" | "chat" | "sent" | "refused";

/** A line of a hosted agent's activity, newest first; a change may be undone. */
export interface HostedActivity {
  /** What names it to its host, such as the change to undo. */
  readonly ref: string;
  readonly at: string;
  readonly kind: HostedActivityKind;
  readonly text: string;
  readonly by?: string;
  readonly undoable: boolean;
}

/** A hosted agent's runs over its last days: how many in all, what they cost as its host writes it, and how many each day, oldest first. */
export interface HostedUsage {
  readonly runs: number;
  readonly cost?: string;
  readonly days: readonly number[];
}

/** Another person's conversation with a hosted agent: with whom, how many messages and when the last was, never what was said. */
export interface HostedConversation {
  readonly with: string;
  readonly messages: number;
  readonly last?: string;
}

/** An action a hosted agent waits for its owner's yes or no to (`answer` change), and since when. */
export interface HostedPending {
  readonly ref: string;
  readonly text: string;
  readonly at: string;
}

/** A section of a hosted agent's page its host can't serve yet, shown as such. */
export type HostedSection = "memory" | "skills" | "permissions";

/**
 * A hosted agent's page, as its host answers a `page` ask. A section left out has nothing to show and isn't shown, unless it is
 * in `missing`, which the host can't serve yet.
 */
export interface HostedPage {
  readonly settings: HostedSettings;
  /** The IANA time zone its host writes its times and schedules in; the page shows every time in it. */
  readonly timeZone?: string;
  /** Where it answers, as a person reads it, such as a person's private chat or a channel. */
  readonly answers?: string;
  /** When it only posts notices and no one chats with it: what it posts and where. */
  readonly notices?: string;
  readonly usage?: HostedUsage;
  /** The other people's conversations with it, never the viewer's own: only who, how many and when. */
  readonly conversations?: readonly HostedConversation[];
  /** The actions it waits for the viewer's yes or no to, when the viewer may answer them. */
  readonly pending?: readonly HostedPending[];
  readonly avatars?: readonly HostedAvatar[];
  readonly tasks?: readonly HostedTask[];
  readonly memory?: HostedMemory;
  readonly skills?: HostedSkills;
  readonly permissions?: HostedPermissions;
  readonly activity?: readonly HostedActivity[];
  readonly missing?: readonly HostedSection[];
}

/** What a viewer changes on a hosted agent, or makes on a host's `maker` session (`create`). */
export type HostedAction =
  | "create"
  | "edit"
  | "delete"
  | "pause"
  | "resume"
  | "task-save"
  | "task-pause"
  | "task-resume"
  | "task-delete"
  | "memory-write"
  | "memory-share"
  | "memory-delete"
  | "skill-add"
  | "skill-remove"
  | "skill-create"
  | "skill-scope"
  | "permissions"
  | "answer"
  | "undo";

/** Every `HostedAction`, for the wire. */
export const hostedActions = [
  "create",
  "edit",
  "delete",
  "pause",
  "resume",
  "task-save",
  "task-pause",
  "task-resume",
  "task-delete",
  "memory-write",
  "memory-share",
  "memory-delete",
  "skill-add",
  "skill-remove",
  "skill-create",
  "skill-scope",
  "permissions",
  "answer",
  "undo",
] as const satisfies readonly HostedAction[];

/**
 * The asks about a hosted agent: `page`, its page; `read`, the text of one of its memory files or skills; `change`, an action on
 * what `target` names (a task, a file, a skill, a change to undo, a pending action to answer `yes` or `no` in its
 * `answer` field) with its fields as text.
 */
export type HostedAsk =
  | { readonly kind: "page" }
  | { readonly kind: "read"; readonly of: "memory" | "skill"; readonly file: string }
  | {
      readonly kind: "change";
      readonly action: HostedAction;
      readonly target?: string;
      readonly fields: Readonly<Record<string, string>>;
    };

/**
 * A host's answers to a hosted agent's asks: its page, or a file's text with the version it read. A change answers `done`,
 * `refused` with why, or `conflict` when a file changed since the version it was edited from, with that file's version now.
 */
export type HostedAnswer =
  | { readonly kind: "page"; readonly page: HostedPage }
  | { readonly kind: "text"; readonly text: string; readonly version?: string }
  | { readonly kind: "conflict"; readonly reason: string; readonly version: string };

/** The limits of a hosted agent's report, page and changes. */
export const hostedRules = {
  avatar: 2048,
  description: 300,
  field: 20_000,
  fieldName: 40,
  fields: 20,
  line: 2000,
  reason: 200,
  text: 200_000,
} as const;
