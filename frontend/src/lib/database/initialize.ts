import { database, sqlite } from "./client";
import { appSettings, goalCategories, profile, taskCategories } from "./schema";

/** Creates the one-row local profile and settings records on first launch. */
export async function ensureSingletonRows() {
	await database
		.insert(profile)
		.values({ id: 1, fullName: "" })
		.onConflictDoNothing();
	await database.insert(appSettings).values({ id: 1 }).onConflictDoNothing();
	await database
		.insert(goalCategories)
		.values([
			{ id: "default-goal-personal", name: "Personal" },
			{ id: "default-goal-miscellaneous", name: "Miscellaneous" },
		])
		.onConflictDoNothing();
	await database
		.insert(taskCategories)
		.values([
			{ id: "default-task-personal", name: "Personal" },
			{ id: "default-task-miscellaneous", name: "Miscellaneous" },
		])
		.onConflictDoNothing();
}

export function resetLocalSqliteDatabase() {
	sqlite.execSync(`
		PRAGMA foreign_keys = OFF;
		DELETE FROM notifications;
		DELETE FROM task_reminders;
		DELETE FROM tasks;
		DELETE FROM task_recurrences;
		DELETE FROM task_categories;
		DELETE FROM habit_logs;
		DELETE FROM habits;
		DELETE FROM milestones;
		DELETE FROM goals;
		DELETE FROM goal_categories;
		DELETE FROM events;
		DELETE FROM progress_log;
		DELETE FROM profile;
		DELETE FROM app_settings;
		PRAGMA foreign_keys = ON;
	`);
	return ensureSingletonRows();
}
