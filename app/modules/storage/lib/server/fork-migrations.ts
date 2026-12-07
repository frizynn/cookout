import { CHANNEL_LAYOUT_MIGRATION, POSTGRES_CHANNEL_LAYOUT_MIGRATION } from "./channel-layout.ts";
import {
  POSTGRES_ROUTING_MIGRATION,
  POSTGRES_WAKE_MIGRATION,
  ROUTING_MIGRATION,
  WAKE_MIGRATION,
} from "./channel-routing.ts";

const READ_AT_MIGRATION = `ALTER TABLE nudges ADD COLUMN read_at TEXT;
   UPDATE nudges SET read_at = raised_at WHERE read = 1;
   ALTER TABLE offline_alerts ADD COLUMN read_at TEXT;
   UPDATE offline_alerts SET read_at = raised_at WHERE read = 1;`;

const READ_POSITION_AT_MIGRATION = `ALTER TABLE channel_read_positions ADD COLUMN read_at TEXT;
   ALTER TABLE thread_read_positions ADD COLUMN read_at TEXT;
   UPDATE channel_read_positions SET read_at = (SELECT created_at FROM messages WHERE id = message_id);
   UPDATE thread_read_positions SET read_at = (SELECT created_at FROM messages WHERE id = message_id);`;

const POSTGRES_READ_POSITION_AT_MIGRATION: readonly string[] = [
  'ALTER TABLE channel_read_positions ADD COLUMN read_at text COLLATE "C"',
  'ALTER TABLE thread_read_positions ADD COLUMN read_at text COLLATE "C"',
  "UPDATE channel_read_positions SET read_at = (SELECT created_at FROM messages WHERE id = message_id)",
  "UPDATE thread_read_positions SET read_at = (SELECT created_at FROM messages WHERE id = message_id)",
];

const POSTGRES_READ_AT_MIGRATION: readonly string[] = [
  'ALTER TABLE nudges ADD COLUMN read_at text COLLATE "C"',
  "UPDATE nudges SET read_at = raised_at WHERE read",
  'ALTER TABLE offline_alerts ADD COLUMN read_at text COLLATE "C"',
  "UPDATE offline_alerts SET read_at = raised_at WHERE read",
];

const HOST_REPORTER_MIGRATION =
  "ALTER TABLE identities ADD COLUMN host_reporter INTEGER NOT NULL DEFAULT 0 CHECK (host_reporter IN (0, 1));";

const POSTGRES_HOST_REPORTER_MIGRATION: readonly string[] = [
  "ALTER TABLE identities ADD COLUMN host_reporter boolean NOT NULL DEFAULT FALSE",
];

export const forkMigrations: readonly string[] = [
  ROUTING_MIGRATION,
  WAKE_MIGRATION,
  CHANNEL_LAYOUT_MIGRATION,
  READ_AT_MIGRATION,
  READ_POSITION_AT_MIGRATION,
  HOST_REPORTER_MIGRATION,
];

export const forkPostgresMigrations: readonly (readonly string[])[] = [
  POSTGRES_ROUTING_MIGRATION,
  POSTGRES_WAKE_MIGRATION,
  POSTGRES_CHANNEL_LAYOUT_MIGRATION,
  POSTGRES_READ_AT_MIGRATION,
  POSTGRES_READ_POSITION_AT_MIGRATION,
  POSTGRES_HOST_REPORTER_MIGRATION,
];
