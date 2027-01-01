import { database } from "./client";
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
