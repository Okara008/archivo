import { createId } from "@/lib/data/localDatabase";
import { getClientDateContext } from "@/lib/dateContext";
import { useLocalDatabase } from "@/lib/data/useLocalDatabase";
import type {
	LocalDatabase,
	TaskCategoryRecord,
	TaskRecord,
} from "@/lib/data/types";

export type TaskStatus = TaskRecord["status"];
export type TaskPriority = TaskRecord["priority"];
export type { TaskRecord };
export type TaskCategory = TaskCategoryRecord;
export type TaskDraft = {
	title: string;
	description: string | null;
	category_id: string | null;
	status: TaskStatus;
	priority: TaskPriority;
	deadline_at: string | null;
	parent_task_id?: string | null;
	goal_id?: string | null;
	milestone_id?: string | null;
};

function withTaskCompletion(
	database: LocalDatabase,
	task: TaskRecord,
	completed: boolean,
) {
	const progress = database.progress_log.filter(
		(entry) =>
			!(entry.kind === "task_completed" && entry.source_id === task.id),
	);
	if (!completed) return progress;
	const existing = database.progress_log.find(
		(entry) =>
			entry.kind === "task_completed" && entry.source_id === task.id,
	);
	if (existing) return database.progress_log;
	return [
		...progress,
		{
			id: createId(),
			user_id: task.user_id,
			kind: "task_completed" as const,
			source_id: task.id,
			local_date: getClientDateContext().currentDate,
		},
	];
}

export function useTaskStore() {
	const { database, isLoading, commit } = useLocalDatabase();
	const tasks = database.tasks;
	const categories = database.task_categories;

	return {
		tasks,
		categories,
		taskReminders: database.task_reminders,
		isLoading,
		addTask(draft: TaskDraft) {
			const id = createId();
			const now = new Date().toISOString();
			const task: TaskRecord = {
				id,
				user_id: database.user.id,
				category_id: draft.category_id,
				parent_task_id: draft.parent_task_id ?? null,
				goal_id: draft.goal_id ?? null,
				milestone_id: draft.milestone_id ?? null,
				recurrence_id: null,
				occurrence_at: null,
				title: draft.title,
				description: draft.description,
				priority: draft.priority,
				status: draft.status,
				deadline_at: draft.deadline_at,
				completed_at: draft.status === "completed" ? now : null,
				archived_at: null,
				created_at: now,
			};
			commit((current) => ({
				...current,
				tasks: [...current.tasks, task],
				progress_log:
					draft.status === "completed"
						? [
								...current.progress_log,
								{
									id: createId(),
									user_id: task.user_id,
									kind: "task_completed",
									source_id: id,
									local_date:
										getClientDateContext().currentDate,
								},
							]
						: current.progress_log,
			}));
			return id;
		},
		updateTask(id: string, draft: TaskDraft) {
			commit((current) => {
				const previous = current.tasks.find((task) => task.id === id);
				if (!previous) return current;
				const task = {
					...previous,
					title: draft.title,
					description: draft.description,
					category_id: draft.category_id,
					goal_id:
						draft.goal_id === undefined
							? previous.goal_id
							: draft.goal_id,
					milestone_id:
						draft.milestone_id === undefined
							? previous.milestone_id
							: draft.milestone_id,
					parent_task_id:
						draft.parent_task_id === undefined
							? previous.parent_task_id
							: draft.parent_task_id,
					status: draft.status,
					priority: draft.priority,
					deadline_at: draft.deadline_at,
					completed_at:
						draft.status === "completed"
							? (previous.completed_at ??
								new Date().toISOString())
							: null,
				};
				return {
					...current,
					tasks: current.tasks.map((item) =>
						item.id === id ? task : item,
					),
					progress_log: withTaskCompletion(
						current,
						task,
						task.status === "completed",
					),
				};
			});
		},
		setTaskStatus(id: string, status: TaskStatus) {
			commit((current) => {
				const previous = current.tasks.find((task) => task.id === id);
				if (!previous) return current;
				const task = {
					...previous,
					status,
					completed_at:
						status === "completed"
							? (previous.completed_at ??
								new Date().toISOString())
							: null,
				};
				return {
					...current,
					tasks: current.tasks.map((item) =>
						item.id === id ? task : item,
					),
					progress_log: withTaskCompletion(
						current,
						task,
						status === "completed",
					),
				};
			});
		},
		archiveTask(id: string) {
			commit((current) => ({
				...current,
				tasks: current.tasks.map((task) =>
					task.id === id
						? { ...task, archived_at: new Date().toISOString() }
						: task,
				),
			}));
		},
		restoreTask(id: string) {
			commit((current) => ({
				...current,
				tasks: current.tasks.map((task) =>
					task.id === id ? { ...task, archived_at: null } : task,
				),
			}));
		},
		deleteTask(id: string) {
			commit((current) => {
				const removedIds = new Set(
					current.tasks
						.filter(
							(task) =>
								task.id === id || task.parent_task_id === id,
						)
						.map((task) => task.id),
				);
				return {
					...current,
					tasks: current.tasks.filter(
						(task) => !removedIds.has(task.id),
					),
					task_reminders: current.task_reminders.filter(
						(item) => !removedIds.has(item.task_id),
					),
					notifications: current.notifications.filter(
						(item) =>
							!item.task_id || !removedIds.has(item.task_id),
					),
					progress_log: current.progress_log.filter(
						(item) => !removedIds.has(item.source_id),
					),
				};
			});
		},
		addCategory(name: string) {
			const category = {
				id: createId(),
				user_id: database.user.id,
				name,
			};
			commit((current) => ({
				...current,
				task_categories: [...current.task_categories, category],
			}));
		},
		renameCategory(id: string, name: string) {
			commit((current) => ({
				...current,
				task_categories: current.task_categories.map((category) =>
					category.id === id &&
					category.name.trim().toLowerCase() !== "miscellaneous"
						? { ...category, name }
						: category,
				),
			}));
		},
		deleteCategory(id: string) {
			commit((current) => {
				const category = current.task_categories.find(
					(item) => item.id === id,
				);
				if (
					!category ||
					category.name.trim().toLowerCase() === "miscellaneous"
				)
					return current;
				const fallback =
					current.task_categories.find(
						(item) =>
							item.name.trim().toLowerCase() === "miscellaneous",
					) ?? current.task_categories.find((item) => item.id !== id);
				return {
					...current,
					task_categories: current.task_categories.filter(
						(item) => item.id !== id,
					),
					tasks: current.tasks.map((task) =>
						task.category_id === id
							? { ...task, category_id: fallback?.id ?? null }
							: task,
					),
				};
			});
		},
	};
}
