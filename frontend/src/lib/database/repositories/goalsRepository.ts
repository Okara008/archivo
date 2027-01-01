import { and, desc, eq, inArray } from "drizzle-orm";
import { database } from "../client";
import { assertIsoTimestamp, createId, localDate, nowIso } from "../dates";
import {
	goalCategories,
	goals,
	milestones,
	progressLog,
	type Goal,
	type GoalCategory,
	type Milestone,
	type NewGoal,
	type NewMilestone,
} from "../schema";

export type GoalWithProgress = Goal & {
	categoryName: string | null;
	milestones: Milestone[];
	progress: number;
};

export async function listGoalCategories(): Promise<GoalCategory[]> {
	return database.select().from(goalCategories).orderBy(goalCategories.name);
}

export async function createGoalCategory(name: string): Promise<GoalCategory> {
	const row = { id: createId(), name: name.trim() };
	await database.insert(goalCategories).values(row);
	return row;
}

export async function renameGoalCategory(id: string, name: string) {
	await database
		.update(goalCategories)
		.set({ name: name.trim() })
		.where(eq(goalCategories.id, id));
}

export async function deleteGoalCategory(id: string) {
	const [category] = await database
		.select()
		.from(goalCategories)
		.where(eq(goalCategories.id, id))
		.limit(1);
	if (!category || category.name.trim().toLowerCase() === "miscellaneous")
		return;
	let [fallback] = await database
		.select()
		.from(goalCategories)
		.where(eq(goalCategories.name, "Miscellaneous"))
		.limit(1);
	if (!fallback) fallback = await createGoalCategory("Miscellaneous");
	await database
		.update(goals)
		.set({ categoryId: fallback.id })
		.where(eq(goals.categoryId, id));
	await database.delete(goalCategories).where(eq(goalCategories.id, id));
}

export async function listGoals(
	options: { archived?: boolean; completed?: boolean } = {},
): Promise<GoalWithProgress[]> {
	const rows = await database
		.select({ goal: goals, categoryName: goalCategories.name })
		.from(goals)
		.leftJoin(goalCategories, eq(goals.categoryId, goalCategories.id))
		.orderBy(desc(goals.createdAt));
	const filtered = rows.filter(
		({ goal }) =>
			(options.archived === undefined ||
				(goal.archivedAt !== null) === options.archived) &&
			(options.completed === undefined ||
				(goal.completedAt !== null) === options.completed),
	);
	const ids = filtered.map(({ goal }) => goal.id);
	const allMilestones = ids.length
		? await database
				.select()
				.from(milestones)
				.where(inArray(milestones.goalId, ids))
		: [];
	const byGoal = new Map<string, Milestone[]>();
	for (const milestone of allMilestones)
		byGoal.set(milestone.goalId, [
			...(byGoal.get(milestone.goalId) ?? []),
			milestone,
		]);
	return filtered.map(({ goal, categoryName }) => {
		const goalMilestones = byGoal.get(goal.id) ?? [];
		const completedCount = goalMilestones.filter(
			(milestone) => milestone.completedAt !== null,
		).length;
		return {
			...goal,
			categoryName,
			milestones: goalMilestones,
			progress: goalMilestones.length
				? Math.round((completedCount / goalMilestones.length) * 100)
				: 0,
		};
	});
}

export async function getGoal(id: string): Promise<GoalWithProgress | null> {
	const [row] = await database
		.select({ goal: goals, categoryName: goalCategories.name })
		.from(goals)
		.leftJoin(goalCategories, eq(goals.categoryId, goalCategories.id))
		.where(eq(goals.id, id))
		.limit(1);
	if (!row) return null;
	const goalMilestones = await database
		.select()
		.from(milestones)
		.where(eq(milestones.goalId, id));
	const completedCount = goalMilestones.filter(
		(milestone) => milestone.completedAt !== null,
	).length;
	return {
		...row.goal,
		categoryName: row.categoryName,
		milestones: goalMilestones,
		progress: goalMilestones.length
			? Math.round((completedCount / goalMilestones.length) * 100)
			: 0,
	};
}

export async function createGoal(
	input: Omit<NewGoal, "id" | "createdAt">,
): Promise<Goal> {
	assertIsoTimestamp(input.deadlineAt, "deadlineAt");
	assertIsoTimestamp(input.completedAt, "completedAt");
	assertIsoTimestamp(input.archivedAt, "archivedAt");
	const row = { ...input, id: createId() };
	return database.transaction(async (tx) => {
		const [created] = await tx.insert(goals).values(row).returning();
		if (created.completedAt) {
			await tx
				.insert(progressLog)
				.values({
					kind: "goal_completed",
					sourceId: created.id,
					localDate: localDate(),
				})
				.onConflictDoUpdate({
					target: [progressLog.kind, progressLog.sourceId],
					set: { localDate: localDate() },
				});
		}
		return created;
	});
}

export async function updateGoal(
	id: string,
	changes: Partial<Omit<NewGoal, "id" | "createdAt">>,
) {
	assertIsoTimestamp(changes.deadlineAt, "deadlineAt");
	assertIsoTimestamp(changes.completedAt, "completedAt");
	assertIsoTimestamp(changes.archivedAt, "archivedAt");
	const [current] = await database
		.select()
		.from(goals)
		.where(eq(goals.id, id))
		.limit(1);
	if (!current) throw new Error(`Goal ${id} does not exist.`);
	const nextCompletedAt =
		changes.completedAt === undefined
			? current.completedAt
			: changes.completedAt;
	await database.transaction(async (tx) => {
		await tx.update(goals).set(changes).where(eq(goals.id, id));
		if (!current.completedAt && nextCompletedAt) {
			await tx
				.insert(progressLog)
				.values({
					kind: "goal_completed",
					sourceId: id,
					localDate: localDate(),
				})
				.onConflictDoUpdate({
					target: [progressLog.kind, progressLog.sourceId],
					set: { localDate: localDate() },
				});
		} else if (current.completedAt && !nextCompletedAt) {
			await tx
				.delete(progressLog)
				.where(
					and(
						eq(progressLog.kind, "goal_completed"),
						eq(progressLog.sourceId, id),
					),
				);
		}
	});
}

export async function setGoalCompleted(id: string, completed: boolean) {
	const [current] = await database
		.select({ completedAt: goals.completedAt })
		.from(goals)
		.where(eq(goals.id, id))
		.limit(1);
	if (!current) throw new Error(`Goal ${id} does not exist.`);
	const completedAt = completed ? (current.completedAt ?? nowIso()) : null;
	await database.transaction(async (tx) => {
		await tx.update(goals).set({ completedAt }).where(eq(goals.id, id));
		if (completed && !current.completedAt)
			await tx
				.insert(progressLog)
				.values({
					kind: "goal_completed",
					sourceId: id,
					localDate: localDate(),
				})
				.onConflictDoUpdate({
					target: [progressLog.kind, progressLog.sourceId],
					set: { localDate: localDate() },
				});
		else if (!completed && current.completedAt)
			await tx
				.delete(progressLog)
				.where(
					and(
						eq(progressLog.kind, "goal_completed"),
						eq(progressLog.sourceId, id),
					),
				);
	});
}

export async function archiveGoal(id: string, archived: boolean) {
	await database
		.update(goals)
		.set({ archivedAt: archived ? nowIso() : null })
		.where(eq(goals.id, id));
}

export async function deleteGoal(id: string) {
	const goalMilestones = await database
		.select({ id: milestones.id })
		.from(milestones)
		.where(eq(milestones.goalId, id));
	await database.transaction(async (tx) => {
		await tx
			.delete(progressLog)
			.where(
				and(
					eq(progressLog.kind, "goal_completed"),
					eq(progressLog.sourceId, id),
				),
			);
		for (const milestone of goalMilestones) {
			await tx
				.delete(progressLog)
				.where(
					and(
						eq(progressLog.kind, "milestone_completed"),
						eq(progressLog.sourceId, milestone.id),
					),
				);
		}
		await tx.delete(goals).where(eq(goals.id, id));
	});
}

export async function listMilestones(goalId: string): Promise<Milestone[]> {
	return database
		.select()
		.from(milestones)
		.where(eq(milestones.goalId, goalId));
}

export async function createMilestone(
	input: Omit<NewMilestone, "id">,
): Promise<Milestone> {
	assertIsoTimestamp(input.deadlineAt, "deadlineAt");
	assertIsoTimestamp(input.completedAt, "completedAt");
	const row = { ...input, id: createId() };
	return database.transaction(async (tx) => {
		const [created] = await tx.insert(milestones).values(row).returning();
		if (created.completedAt) {
			await tx
				.insert(progressLog)
				.values({
					kind: "milestone_completed",
					sourceId: created.id,
					localDate: localDate(),
				})
				.onConflictDoUpdate({
					target: [progressLog.kind, progressLog.sourceId],
					set: { localDate: localDate() },
				});
		}
		return created;
	});
}

export async function updateMilestone(
	id: string,
	changes: Partial<Omit<NewMilestone, "id" | "goalId">>,
) {
	assertIsoTimestamp(changes.deadlineAt, "deadlineAt");
	assertIsoTimestamp(changes.completedAt, "completedAt");
	const [current] = await database
		.select()
		.from(milestones)
		.where(eq(milestones.id, id))
		.limit(1);
	if (!current) throw new Error(`Milestone ${id} does not exist.`);
	const completedAt =
		changes.completedAt === undefined
			? current.completedAt
			: changes.completedAt;
	await database.transaction(async (tx) => {
		await tx.update(milestones).set(changes).where(eq(milestones.id, id));
		if (!current.completedAt && completedAt) {
			await tx
				.insert(progressLog)
				.values({
					kind: "milestone_completed",
					sourceId: id,
					localDate: localDate(),
				})
				.onConflictDoUpdate({
					target: [progressLog.kind, progressLog.sourceId],
					set: { localDate: localDate() },
				});
		} else if (current.completedAt && !completedAt) {
			await tx
				.delete(progressLog)
				.where(
					and(
						eq(progressLog.kind, "milestone_completed"),
						eq(progressLog.sourceId, id),
					),
				);
		}
	});
}

export async function setMilestoneCompleted(id: string, completed: boolean) {
	const [current] = await database
		.select({ completedAt: milestones.completedAt })
		.from(milestones)
		.where(eq(milestones.id, id))
		.limit(1);
	if (!current) throw new Error(`Milestone ${id} does not exist.`);
	const completedAt = completed ? (current.completedAt ?? nowIso()) : null;
	await database.transaction(async (tx) => {
		await tx
			.update(milestones)
			.set({ completedAt })
			.where(eq(milestones.id, id));
		if (completed && !current.completedAt)
			await tx
				.insert(progressLog)
				.values({
					kind: "milestone_completed",
					sourceId: id,
					localDate: localDate(),
				})
				.onConflictDoUpdate({
					target: [progressLog.kind, progressLog.sourceId],
					set: { localDate: localDate() },
				});
		else if (!completed && current.completedAt)
			await tx
				.delete(progressLog)
				.where(
					and(
						eq(progressLog.kind, "milestone_completed"),
						eq(progressLog.sourceId, id),
					),
				);
	});
}

export async function deleteMilestone(id: string) {
	await database.transaction(async (tx) => {
		await tx
			.delete(progressLog)
			.where(
				and(
					eq(progressLog.kind, "milestone_completed"),
					eq(progressLog.sourceId, id),
				),
			);
		await tx.delete(milestones).where(eq(milestones.id, id));
	});
}
