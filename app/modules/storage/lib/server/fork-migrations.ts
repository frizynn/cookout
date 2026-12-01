import { CHANNEL_LAYOUT_MIGRATION, POSTGRES_CHANNEL_LAYOUT_MIGRATION } from "./channel-layout.ts";
import {
  POSTGRES_ROUTING_MIGRATION,
  POSTGRES_WAKE_MIGRATION,
  ROUTING_MIGRATION,
  WAKE_MIGRATION,
} from "./channel-routing.ts";

export const forkMigrations: readonly string[] = [ROUTING_MIGRATION, WAKE_MIGRATION, CHANNEL_LAYOUT_MIGRATION];

export const forkPostgresMigrations: readonly (readonly string[])[] = [
  POSTGRES_ROUTING_MIGRATION,
  POSTGRES_WAKE_MIGRATION,
  POSTGRES_CHANNEL_LAYOUT_MIGRATION,
];
