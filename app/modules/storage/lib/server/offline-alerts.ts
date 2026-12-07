import { Array as Arr, DateTime, Effect, Number as Num, Option, Order, Predicate } from "effect";
import type { NewLoginAlert, StoredInboxAlert, StoredLoginAlert } from "./inbox-alerts.ts";
import type { OfflineAlert, OfflineAlertId, OfflineReason } from "../../../presence/index.ts";
import type { Fails } from "./errors.ts";
import type { IdentityName } from "../../../identities/index.ts";
import type { IsoTime } from "../../../time/index.ts";
import type { MemoryState } from "./memory-state.ts";
import type { TriggerFailure } from "../../../triggers/index.ts";
import { isOfflineAlertId } from "../../../presence/index.ts";
import { isoTimeOf } from "../../../time/server.ts";

interface NewOfflineAlert {
  readonly agent: IdentityName;
  readonly owner: IdentityName;
  readonly offlineReason: OfflineReason;
  readonly raisedAt: IsoTime;
  readonly trigger?: TriggerFailure;
}

interface OfflineAlertsSection {
  readonly recordOfflineAlert: (alert: NewOfflineAlert) => Fails<OfflineAlert>;
  readonly recordLoginAlert: (alert: NewLoginAlert) => Fails<StoredLoginAlert>;
  readonly listAlerts: (owner: IdentityName) => Fails<readonly StoredInboxAlert[]>;
  readonly markAlertRead: (owner: IdentityName, id: OfflineAlertId) => Fails<StoredInboxAlert | null>;
  readonly markAlertsRead: (owner: IdentityName, upTo: OfflineAlertId) => Fails<readonly StoredInboxAlert[]>;
  readonly markAlertUnread: (owner: IdentityName, id: OfflineAlertId) => Fails<StoredInboxAlert | null>;
  readonly clearReadAlerts: (before: IsoTime) => Fails<void>;
  readonly markBackOnline: (agent: IdentityName, at: IsoTime) => Fails<readonly OfflineAlert[]>;
  readonly markTriggerAlertsCleared: (agent: IdentityName, at: IsoTime) => Fails<readonly OfflineAlert[]>;
}

type StoredAlert = StoredInboxAlert & { readonly owner: IdentityName };

interface Change {
  readonly matches: (alert: StoredAlert) => boolean;
  readonly change: (alert: StoredAlert) => StoredAlert;
}

const STEP = 1;

const TRIGGER_FAILED: OfflineReason = "trigger failed";

type StoredOfflineAlert = OfflineAlert & { readonly owner: IdentityName };

function isOffline(alert: StoredAlert): alert is StoredOfflineAlert {
  return "agent" in alert;
}

function isWaiting(alert: StoredOfflineAlert, agent: IdentityName): boolean {
  return alert.agent === agent && Predicate.isUndefined(alert.backOnlineAt);
}

function backAt(agent: IdentityName, at: IsoTime, triggerFailed: boolean): Change {
  return {
    change: (alert) => ({ ...alert, backOnlineAt: at }),
    matches: (alert) =>
      isOffline(alert) && isWaiting(alert, agent) && (alert.offlineReason === TRIGGER_FAILED) === triggerFailed,
  };
}

const byId = Order.mapInput(Num.Order, (alert: StoredInboxAlert) => alert.id);

function sortedById<Alert extends StoredInboxAlert>(alerts: readonly Alert[]): readonly Alert[] {
  return Arr.sort(alerts, byId);
}

function withoutOwner({ owner: _owner, ...alert }: StoredAlert): StoredInboxAlert {
  return alert;
}

function isOfflineAlert(alert: StoredInboxAlert): alert is OfflineAlert {
  return "agent" in alert;
}

function offlineOnly(alerts: readonly StoredInboxAlert[]): readonly OfflineAlert[] {
  return Arr.filter(alerts, isOfflineAlert);
}

function involves(identity: IdentityName): (alert: StoredAlert) => boolean {
  return (alert) => alert.owner === identity || (isOffline(alert) && alert.agent === identity);
}

function alertIdOf(value: number): OfflineAlertId {
  return Option.getOrThrow(Option.liftPredicate(value, isOfflineAlertId));
}

function markedRead(alert: StoredAlert): StoredAlert {
  return { ...alert, read: true };
}

function changedIf({ change, matches }: Change): (alert: StoredAlert) => StoredAlert {
  return (alert) => {
    if (matches(alert)) {
      return change(alert);
    }
    return alert;
  };
}

type MemoryOfflineAlertsSection = OfflineAlertsSection & {
  readonly dropOfflineAlerts: (identity: IdentityName) => Effect.Effect<void>;
};

function markedUnread(alert: StoredAlert): StoredAlert {
  return { ...alert, read: false };
}

function firstOrNull(alerts: readonly StoredInboxAlert[]): StoredInboxAlert | null {
  return Option.getOrNull(Arr.head(alerts));
}

interface ReadTimes {
  readonly stamped: (read: readonly StoredInboxAlert[]) => Effect.Effect<readonly StoredInboxAlert[]>;
  readonly keeps: (before: IsoTime) => (alert: StoredAlert) => boolean;
  readonly shown: (alert: StoredInboxAlert) => StoredInboxAlert;
  readonly unstamped: (unread: readonly StoredInboxAlert[]) => readonly StoredInboxAlert[];
}

function readTimes(): ReadTimes {
  const readAt = new Map<OfflineAlertId, IsoTime>();
  function shown(alert: StoredInboxAlert): StoredInboxAlert {
    const at = readAt.get(alert.id);
    if (!alert.read || typeof at !== "string") {
      return alert;
    }
    return { ...alert, readAt: at };
  }
  return {
    keeps: (before) => (alert) => !alert.read || (readAt.get(alert.id) ?? before) >= before,
    shown,
    stamped: (read) =>
      Effect.map(DateTime.now, (now) => {
        for (const alert of read) {
          readAt.set(alert.id, isoTimeOf(now));
        }
        return Arr.map(read, shown);
      }),
    unstamped: (unread) => {
      for (const alert of unread) {
        readAt.delete(alert.id);
      }
      return unread;
    },
  };
}

type ReadMarks = Pick<OfflineAlertsSection, "markAlertRead" | "markAlertUnread" | "markAlertsRead">;

interface Marks {
  readonly open: <Value>(work: () => Value) => Fails<Value>;
  readonly changed: (change: Change) => readonly StoredInboxAlert[];
  readonly times: ReadTimes;
}

function readMarks({ changed, open, times }: Marks): ReadMarks {
  const { stamped } = times;
  function one(owner: IdentityName, id: OfflineAlertId, change: Change["change"]): readonly StoredInboxAlert[] {
    return changed({ change, matches: (alert) => alert.owner === owner && alert.id === id });
  }
  return {
    markAlertRead: (owner, id) =>
      Effect.map(
        Effect.flatMap(
          open(() => one(owner, id, markedRead)),
          stamped,
        ),
        firstOrNull,
      ),
    markAlertUnread: (owner, id) => open(() => firstOrNull(times.unstamped(one(owner, id, markedUnread)))),
    markAlertsRead: (owner, upTo) =>
      Effect.flatMap(
        open(() =>
          changed({ change: markedRead, matches: (alert) => alert.owner === owner && alert.id <= upTo && !alert.read }),
        ),
        stamped,
      ),
  };
}

function memoryOfflineAlerts(state: MemoryState): MemoryOfflineAlertsSection {
  let alerts: readonly StoredAlert[] = [];
  let raised = 0;
  const times = readTimes();
  function changed(change: Change): readonly StoredInboxAlert[] {
    const changing = Arr.filter(alerts, change.matches);
    alerts = Arr.map(alerts, changedIf(change));
    return Arr.map(changing, (alert) => withoutOwner(change.change(alert)));
  }
  function open<Value>(work: () => Value): Fails<Value> {
    return Effect.andThen(state.ensureOpen, Effect.sync(work));
  }
  function nextId(): OfflineAlertId {
    raised += STEP;
    return alertIdOf(raised);
  }
  function kept<Alert extends StoredAlert>(stored: Alert): Omit<Alert, "owner"> {
    alerts = [...alerts, stored];
    const { owner: _owner, ...shown } = stored;
    return shown;
  }
  return {
    ...readMarks({ changed, open, times }),
    clearReadAlerts: (before) =>
      open(() => {
        alerts = Arr.filter(alerts, times.keeps(before));
      }),
    dropOfflineAlerts: (identity) =>
      Effect.sync(() => {
        alerts = Arr.filter(alerts, (alert) => !involves(identity)(alert));
      }),
    listAlerts: (owner) =>
      open(() =>
        Arr.map(
          Arr.filter(alerts, (alert) => alert.owner === owner),
          (alert) => times.shown(withoutOwner(alert)),
        ),
      ),
    markBackOnline: (agent, at) => open(() => offlineOnly(changed(backAt(agent, at, false)))),
    markTriggerAlertsCleared: (agent, at) => open(() => offlineOnly(changed(backAt(agent, at, true)))),
    recordLoginAlert: (alert) => open(() => kept({ ...alert, id: nextId(), read: false })),
    recordOfflineAlert: (alert) => open(() => kept({ ...alert, id: nextId(), read: false })),
  };
}

const OFFLINE_ALERTS_MIGRATION = `CREATE TABLE offline_alerts (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     agent_name TEXT NOT NULL REFERENCES identities (name) ON DELETE CASCADE,
     owner_name TEXT NOT NULL REFERENCES identities (name) ON DELETE CASCADE,
     offline_reason TEXT NOT NULL,
     raised_at TEXT NOT NULL,
     read INTEGER NOT NULL CHECK (read IN (0, 1)),
     back_online_at TEXT
   ) STRICT;
   CREATE INDEX offline_alerts_by_owner ON offline_alerts (owner_name, id);`;

export {
  type OfflineAlertsSection,
  OFFLINE_ALERTS_MIGRATION,
  TRIGGER_FAILED,
  isOfflineAlert,
  memoryOfflineAlerts,
  offlineOnly,
  sortedById,
};
