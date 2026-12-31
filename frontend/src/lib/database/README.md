# Local SQLite data layer

Archievo's local data module uses Expo SQLite for storage and Drizzle for its typed schema and query builder. It has no network or account dependency. The database file is `archievo.db`.

## Layout

- `schema.ts` declares the SQLite tables and inferred row/input types.
- `client.ts` opens the database and enables foreign key enforcement.
- `repositories/` contains async persistence functions grouped by feature.
- `initialize.ts` inserts the fixed profile and settings rows on first launch.
- `../../../drizzle/` contains generated, app-bundled SQL migrations.

The root layout applies migrations before rendering routes. Generate a schema migration after changing `schema.ts` with `npm run db:generate`. Migrations are additive; existing JSON seed files and AsyncStorage keys remain untouched.

## Important data rules

- Datetime inputs use ISO 8601 strings with a timezone. Date-only values use `YYYY-MM-DD`; event times use `HH:mm` or `HH:mm:ss`.
- Goal progress is computed from its milestones at read time.
- Task links, one-level subtasks, completion timestamps, and progress log updates are validated or written in repository functions.
- Deleting a task is permanent. Task reminders and subtasks cascade; completion/overdue progress entries are removed explicitly because progress log sources have no foreign keys.
- Habit logs and progress log use their requested composite keys. They do not have generated `id` columns.
- Profile and app settings are singleton rows with `id = 1`.

## Current boundary

The new SQLite repositories are available through `@/lib/database/repositories`. Existing screens and feature stores still use the earlier AsyncStorage-backed data module. This data-only change does not migrate or delete their saved JSON/AsyncStorage data; moving those stores to these repositories is a separate integration step.
