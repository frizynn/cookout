const UNDO_MOVING_OVER: readonly string[] = [
  "DROP TABLE closed_folders",
  "DROP TABLE channel_layout",
  "ALTER TABLE channels DROP COLUMN fallback_wake",
  "DROP TABLE board_limits",
  "DROP TABLE message_routes",
  "ALTER TABLE messages DROP COLUMN route",
  "ALTER TABLE channels DROP COLUMN owner, DROP COLUMN router, DROP COLUMN router_secret, DROP COLUMN fallback",
  "ALTER TABLE identities DROP COLUMN offline_alerts",
  "DROP TABLE admins_awaiting_login_links",
  `CREATE TABLE admin_setting (
     only_row integer PRIMARY KEY CHECK (only_row = 1),
     identity_name text COLLATE "C" NOT NULL,
     token_hash text COLLATE "C" NOT NULL
   )`,
];

export { UNDO_MOVING_OVER };
