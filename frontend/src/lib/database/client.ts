import { drizzle } from "drizzle-orm/expo-sqlite";
import * as SQLite from "expo-sqlite";
import * as schema from "./schema";

if (process.env.EXPO_OS === "web") SQLite.configureWeb({});

export const sqlite = SQLite.openDatabaseSync("archievo.db", {
	enableChangeListener: true,
});
sqlite.execSync("PRAGMA foreign_keys = ON;");

export const database = drizzle(sqlite, { schema });
export type Database = typeof database;
