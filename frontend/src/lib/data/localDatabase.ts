import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import emptySeed from "@/lib/mock/currentUser.json";
import sampleSeed from "@/lib/mock/sampleUser.json";
import { DATA_SOURCE } from "./source";
import type { LocalDatabase } from "./types";

export const LOCAL_DATABASE_STORAGE_KEY = `archievo.local-database.${DATA_SOURCE}.v1`;
const idFields = new Set([
	"id",
	"user_id",
	"category_id",
	"parent_task_id",
	"goal_id",
	"milestone_id",
	"recurrence_id",
	"task_id",
	"event_id",
	"habit_id",
	"source_id",
]);
function legacyUuid(value: number) {
	return `00000000-0000-4000-8000-${String(Math.trunc(value)).padStart(12, "0")}`;
}
function ensureDefaultCategories(data: Record<string, any>) {
	const defaults = ["Personal", "Miscellaneous"];
	const ensure = (key: "goal_categories" | "task_categories") => {
		const categories = Array.isArray(data[key]) ? data[key] : [];
		for (const name of defaults) {
			if (
				!categories.some(
					(category: any) =>
						String(category?.name).toLowerCase() ===
						name.toLowerCase(),
				)
			) {
				categories.push({
					id: createId(),
					user_id: data.user?.id ?? createId(),
					name,
				});
			}
		}
		const orderedDefaults = defaults
			.map((name) =>
				categories.find(
					(category: any) =>
						String(category?.name).toLowerCase() ===
						name.toLowerCase(),
				),
			)
			.filter(Boolean);
		const remaining = categories.filter(
			(category: any) =>
				!defaults.some(
					(name) =>
						String(category?.name).toLowerCase() ===
						name.toLowerCase(),
				),
		);
		data[key] = [...orderedDefaults, ...remaining];
	};
	ensure("goal_categories");
	ensure("task_categories");
}
function normalizeDatabase(value: unknown): LocalDatabase {
	const data = JSON.parse(JSON.stringify(value)) as Record<string, any>;
	function normalizeIds(item: any, key = ""): any {
		if (Array.isArray(item))
			return item.map((child) => normalizeIds(child));
		if (!item || typeof item !== "object")
			return idFields.has(key) && typeof item === "number"
				? legacyUuid(item)
				: item;
		for (const [childKey, childValue] of Object.entries(item))
			item[childKey] = normalizeIds(childValue, childKey);
		return item;
	}
	normalizeIds(data);
	ensureDefaultCategories(data);
	data.user.phone_number ??= "";
	delete data.user.username;
	data.user.auth_user_id ??= createId();
	data.user_settings.id ??= createId();
	data.user_settings.pause_all ??= false;
	data.user_settings.default_snooze_mins ??= 15;
	for (const log of data.habit_logs ?? []) log.id ??= createId();
	for (const entry of data.progress_log ?? []) entry.id ??= createId();
	for (const habit of data.habits ?? [])
		habit.reminder_time ??= data.user_settings.habit_remind_time;
	ensureDefaultCategories(data);
	return data as unknown as LocalDatabase;
}
const seed = normalizeDatabase(
	DATA_SOURCE === "sample" ? sampleSeed : emptySeed,
);
export const seedDatabase = seed;
let writeQueue: Promise<unknown> = Promise.resolve();

export function createId() {
	return Crypto.randomUUID();
}

async function readUnlocked(): Promise<LocalDatabase> {
	const stored = await AsyncStorage.getItem(LOCAL_DATABASE_STORAGE_KEY);
	if (stored) {
		const normalized = normalizeDatabase(JSON.parse(stored));
		const serialized = JSON.stringify(normalized);
		if (serialized !== stored)
			await AsyncStorage.setItem(LOCAL_DATABASE_STORAGE_KEY, serialized);
		return normalized;
	}
	const initial = JSON.parse(JSON.stringify(seed)) as LocalDatabase;
	await AsyncStorage.setItem(
		LOCAL_DATABASE_STORAGE_KEY,
		JSON.stringify(initial),
	);
	return initial;
}

export async function getLocalDatabase(): Promise<LocalDatabase> {
	await writeQueue.catch(() => undefined);
	return readUnlocked();
}

export function updateLocalDatabase(
	update: (current: LocalDatabase) => LocalDatabase,
) {
	const result = writeQueue.then(async () => {
		const current = await readUnlocked();
		const next = update(current);
		await AsyncStorage.setItem(
			LOCAL_DATABASE_STORAGE_KEY,
			JSON.stringify(next),
		);
		return next;
	});
	writeQueue = result.then(
		() => undefined,
		() => undefined,
	);
	return result;
}

export function resetLocalDatabase() {
	const result = writeQueue.then(async () => {
		const initial = JSON.parse(
			JSON.stringify(seedDatabase),
		) as LocalDatabase;
		await AsyncStorage.setItem(
			LOCAL_DATABASE_STORAGE_KEY,
			JSON.stringify(initial),
		);
		return initial;
	});
	writeQueue = result.then(
		() => undefined,
		() => undefined,
	);
	return result;
}
