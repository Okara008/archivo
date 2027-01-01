import { and, desc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { database } from "../client";
import {
	assertIsoTimestamp,
	assertLocalDate,
	createId,
	localDate,
	nowIso,
} from "../dates";
import {
	goals,
	milestones,
	progressLog,
	taskCategories,
	taskRecurrences,
	taskReminders,
	tasks,
	type NewTask,
	type NewTaskRecurrence,
	type NewTaskReminder,
	type Task,
	type TaskCategory,
	type TaskRecurrence,
	type TaskReminder,
} from "../schema";

export type TaskFilter = {
	status?: Task["status"];
	categoryId?: string;
	archived?: boolean;
	parentTaskId?: string | null;
};
export type TaskInput = Omit<NewTask, "id" | "createdAt" | "completedAt"> & {
	completedAt?: string | null;
};

export async function listTaskCategories(): Promise<TaskCategory[]> {
	return database.select().from(taskCategories).orderBy(taskCategories.name);
}

export async function createTaskCategory(name: string): Promise<TaskCategory> {
	const [row] = await database
		.insert(taskCategories)
		.values({ id: createId(), name: name.trim() })
		.returning();
	return row;
}

export async function renameTaskCategory(id: string, name: string) {
	await database
		.update(taskCategories)
		.set({ name: name.trim() })
		.where(eq(taskCategories.id, id));
}

export async function deleteTaskCategory(id: string) {
	const [category] = await database
		.select()
		.from(taskCategories)
		.where(eq(taskCategories.id, id))
		.limit(1);
	if (!category || category.name.trim().toLowerCase() === "miscellaneous")
		return;
	let [fallback] = await database
		.select()
		.from(taskCategories)
		.where(eq(taskCategories.name, "Miscellaneous"))
		.limit(1);
	if (!fallback) fallback = await createTaskCategory("Miscellaneous");
	await database
		.update(tasks)
		.set({ categoryId: fallback.id })
		.where(eq(tasks.categoryId, id));
	await database.delete(taskCategories).where(eq(taskCategories.id, id));
}

export async function listTasks(filter: TaskFilter = {}): Promise<Task[]> {
	const conditions = [];
	if (filter.status !== undefined)
		conditions.push(eq(tasks.status, filter.status));
	if (filter.categoryId !== undefined)
		conditions.push(eq(tasks.categoryId, filter.categoryId));
	if (filter.archived !== undefined)
		conditions.push(
			filter.archived
				? isNotNull(tasks.archivedAt)
				: isNull(tasks.archivedAt),
		);
	if (filter.parentTaskId !== undefined)
		conditions.push(
			filter.parentTaskId === null
				? isNull(tasks.parentTaskId)
				: eq(tasks.parentTaskId, filter.parentTaskId),
		);
	return database
		.select()
		.from(tasks)
		.where(conditions.length ? and(...conditions) : undefined)
		.orderBy(desc(tasks.createdAt));
}

export async function getTask(
	id: string,
): Promise<(Task & { categoryName: string | null; subtasks: Task[] }) | null> {
	const [row] = await database
		.select({ task: tasks, categoryName: taskCategories.name })
		.from(tasks)
		.leftJoin(taskCategories, eq(tasks.categoryId, taskCategories.id))
		.where(eq(tasks.id, id))
		.limit(1);
	if (!row) return null;
	const subtasks = await database
		.select()
		.from(tasks)
		.where(eq(tasks.parentTaskId, id));
	return { ...row.task, categoryName: row.categoryName, subtasks };
}

export async function createTask(input: TaskInput): Promise<Task> {
	assertIsoTimestamp(input.occurrenceAt, "occurrenceAt");
	assertIsoTimestamp(input.deadlineAt, "deadlineAt");
	assertIsoTimestamp(input.completedAt, "completedAt");
	assertIsoTimestamp(input.archivedAt, "archivedAt");
	const id = createId();
	await validateTask(input, id, null);
	const status = input.status ?? "todo";
	const completedAt =
		status === "completed" ? (input.completedAt ?? nowIso()) : null;
	const [created] = await database.transaction(async (tx) => {
		const [row] = await tx
			.insert(tasks)
			.values({ ...input, status, id, completedAt })
			.returning();
		if (row.status === "completed") {
			await tx
				.insert(progressLog)
				.values({
					kind: "task_completed",
					sourceId: row.id,
					localDate: localDate(),
				})
				.onConflictDoUpdate({
					target: [progressLog.kind, progressLog.sourceId],
					set: { localDate: localDate() },
				});
		}
		return [row];
	});
	return created;
}

export async function updateTask(
	id: string,
	changes: Partial<Omit<TaskInput, "id">>,
) {
	assertIsoTimestamp(changes.occurrenceAt, "occurrenceAt");
	assertIsoTimestamp(changes.deadlineAt, "deadlineAt");
	assertIsoTimestamp(changes.completedAt, "completedAt");
	assertIsoTimestamp(changes.archivedAt, "archivedAt");
	const [current] = await database
		.select()
		.from(tasks)
		.where(eq(tasks.id, id))
		.limit(1);
	if (!current) throw new Error(`Task ${id} does not exist.`);
	const next = { ...current, ...changes };
	await validateTask(next, id, current.parentTaskId);
	const status = changes.status ?? current.status;
	const completedAt =
		status === "completed"
			? (current.completedAt ?? changes.completedAt ?? nowIso())
			: null;
	const wasCompleted =
		current.status === "completed" && current.completedAt !== null;
	await database.transaction(async (tx) => {
		await tx
			.update(tasks)
			.set({ ...changes, status, completedAt })
			.where(eq(tasks.id, id));
		if (status === "completed" && !wasCompleted) {
			await tx
				.insert(progressLog)
				.values({
					kind: "task_completed",
					sourceId: id,
					localDate: localDate(),
				})
				.onConflictDoUpdate({
					target: [progressLog.kind, progressLog.sourceId],
					set: { localDate: localDate() },
				});
		} else if (status !== "completed") {
			await tx
				.delete(progressLog)
				.where(
					and(
						eq(progressLog.kind, "task_completed"),
						eq(progressLog.sourceId, id),
					),
				);
		}
	});
}

export async function setTaskStatus(id: string, status: Task["status"]) {
	await updateTask(id, { status });
}

export async function archiveTask(id: string, archived: boolean) {
	await database
		.update(tasks)
		.set({ archivedAt: archived ? nowIso() : null })
		.where(eq(tasks.id, id));
}

/** Removes a task permanently. Its subtasks and reminders cascade with it. */
export async function deleteTask(id: string) {
	const children = await database
		.select({ id: tasks.id })
		.from(tasks)
		.where(eq(tasks.parentTaskId, id));
	const ids = [id, ...children.map((child) => child.id)];
	await database.transaction(async (tx) => {
		await tx
			.delete(progressLog)
			.where(
				and(
					inArray(progressLog.sourceId, ids),
					inArray(progressLog.kind, [
						"task_completed",
						"task_overdue",
					]),
				),
			);
		await tx.delete(tasks).where(eq(tasks.id, id));
	});
}

export async function createTaskRecurrence(
	input: Omit<NewTaskRecurrence, "id">,
): Promise<TaskRecurrence> {
	assertIsoTimestamp(input.startsAt, "startsAt");
	assertIsoTimestamp(input.nextAt, "nextAt");
	assertIsoTimestamp(input.stoppedAt, "stoppedAt");
	const [row] = await database
		.insert(taskRecurrences)
		.values({ ...input, id: createId() })
		.returning();
	return row;
}

export async function updateTaskRecurrence(
	id: string,
	changes: Partial<Omit<NewTaskRecurrence, "id">>,
) {
	assertIsoTimestamp(changes.startsAt, "startsAt");
	assertIsoTimestamp(changes.nextAt, "nextAt");
	assertIsoTimestamp(changes.stoppedAt, "stoppedAt");
	await database
		.update(taskRecurrences)
		.set(changes)
		.where(eq(taskRecurrences.id, id));
}

export async function stopTaskRecurrence(id: string, stoppedAt = nowIso()) {
	assertIsoTimestamp(stoppedAt, "stoppedAt");
	await database
		.update(taskRecurrences)
		.set({ stoppedAt })
		.where(eq(taskRecurrences.id, id));
}

export async function deleteTaskRecurrence(id: string) {
	await database.delete(taskRecurrences).where(eq(taskRecurrences.id, id));
}

export async function listTaskReminders(
	taskId: string,
): Promise<TaskReminder[]> {
	return database
		.select()
		.from(taskReminders)
		.where(eq(taskReminders.taskId, taskId));
}

export async function addTaskReminder(
	input: Omit<NewTaskReminder, "id">,
): Promise<TaskReminder> {
	const [row] = await database
		.insert(taskReminders)
		.values({ ...input, id: createId() })
		.returning();
	return row;
}

export async function updateTaskReminder(
	id: string,
	changes: Partial<Pick<NewTaskReminder, "minutesBefore">>,
) {
	await database
		.update(taskReminders)
		.set(changes)
		.where(eq(taskReminders.id, id));
}

export async function deleteTaskReminder(id: string) {
	await database.delete(taskReminders).where(eq(taskReminders.id, id));
}

async function validateTask(
	task: Pick<TaskInput, "goalId" | "milestoneId" | "parentTaskId">,
	taskId: string,
	previousParentId: string | null,
) {
	if (task.parentTaskId) {
		if (task.parentTaskId === taskId)
			throw new Error("A task cannot be its own parent.");
		const [parent] = await database
			.select({ id: tasks.id, parentTaskId: tasks.parentTaskId })
			.from(tasks)
			.where(eq(tasks.id, task.parentTaskId))
			.limit(1);
		if (!parent)
			throw new Error("The selected parent task does not exist.");
		if (parent.parentTaskId !== null)
			throw new Error("Subtasks can only have one level.");
	}
	if (task.parentTaskId !== previousParentId) {
		const [child] = await database
			.select({ id: tasks.id })
			.from(tasks)
			.where(eq(tasks.parentTaskId, taskId))
			.limit(1);
		if (child)
			throw new Error("A task with subtasks cannot be reparented.");
	}
	if (task.milestoneId) {
		const [milestone] = await database
			.select({ goalId: milestones.goalId })
			.from(milestones)
			.where(eq(milestones.id, task.milestoneId))
			.limit(1);
		if (!milestone)
			throw new Error("The selected milestone does not exist.");
		if (task.goalId && task.goalId !== milestone.goalId)
			throw new Error(
				"A task's milestone must belong to its selected goal.",
			);
	}
	if (task.goalId) {
		const [goal] = await database
			.select({ id: goals.id })
			.from(goals)
			.where(eq(goals.id, task.goalId))
			.limit(1);
		if (!goal) throw new Error("The selected goal does not exist.");
	}
}

export async function recordTaskOverdue(id: string, date = localDate()) {
	assertLocalDate(date, "localDate");
	await database
		.insert(progressLog)
		.values({ kind: "task_overdue", sourceId: id, localDate: date })
		.onConflictDoUpdate({
			target: [progressLog.kind, progressLog.sourceId],
			set: { localDate: date },
		});
}

export async function clearTaskOverdue(id: string) {
	await database
		.delete(progressLog)
		.where(
			and(
				eq(progressLog.kind, "task_overdue"),
				eq(progressLog.sourceId, id),
			),
		);
}
