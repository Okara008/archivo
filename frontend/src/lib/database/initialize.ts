import { database } from "./client";
import { appSettings, profile } from "./schema";

/** Creates the one-row local profile and settings records on first launch. */
export async function ensureSingletonRows() {
  await database.insert(profile).values({ id: 1, fullName: "" }).onConflictDoNothing();
  await database.insert(appSettings).values({ id: 1 }).onConflictDoNothing();
}
