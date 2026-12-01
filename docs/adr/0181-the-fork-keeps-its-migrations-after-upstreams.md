# The fork keeps its migrations after upstream's

Status: accepted (fork, 2026-12-01)

Migrations apply by position. This fork added two (a channel's routing and its fallback's wake) at versions 45 and 46
before upstream put its own there (0.13 and 0.14). From the merge of 0.14.2 on, the fork's migrations go after
upstream's, so the list begins with upstream's entry for entry, and each later merge appends upstream's before them.

A database the fork left at version 46 with `channels.fallback_wake` is the old layout: on open it takes upstream's
migrations from position 44 up to the fork's in one transaction and is set to the version after the fork's second
(`moved-fork-migrations.ts`). Any other database migrates as before. Postgres has no board of this fork deployed, so
its list only moves.
