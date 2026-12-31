# Temporary local data layer

`localDatabase.ts` is the only persistence boundary. It loads the selected JSON seed on first use and stores the database snapshot in AsyncStorage. TanStack Query reads that service, keeps the active snapshot in its cache, persists the cache, and invalidates the database and banner queries after mutations.

The empty seed is the default. To use the separate sample records, change `DATA_SOURCE` in `source.ts` from `"empty"` to `"sample"`. Each source has a separate storage key. `clearLocalDataCache()` clears both source snapshots and the TanStack cache so the selected seed is loaded again. It is exported for a future logout flow; authentication is not connected yet.

## Schema changes needed before Supabase

- Add `reminder_time TIME` to `habits`, or decide how it maps to the existing `user_settings.habit_remind_time` field.
- Add `pause_all BOOLEAN NOT NULL DEFAULT FALSE` to `user_settings`.
- Add `default_snooze_mins INTEGER NOT NULL DEFAULT 15` to `user_settings`.

The attached UUID SQL remains a reference and is not run by this app.
