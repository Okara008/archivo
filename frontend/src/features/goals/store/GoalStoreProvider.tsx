import { createId } from "@/lib/data/localDatabase";
import { getClientDateContext } from "@/lib/dateContext";
import { useLocalDatabase } from "@/lib/data/useLocalDatabase";
import type {
	GoalCategoryRecord,
	GoalRecord,
	MilestoneRecord,
} from "@/lib/data/types";

export type GoalTerm = GoalRecord["term"];
export type GoalPriority = GoalRecord["priority"];
export type { GoalRecord, MilestoneRecord };
export type GoalCategory = GoalCategoryRecord;
export type GoalDraft = Pick<
	GoalRecord,
	| "category_id"
	| "title"
	| "description"
	| "term"
	| "priority"
	| "deadline_at"
>;
export type MilestoneDraft = Pick<MilestoneRecord, "title" | "deadline_at">;

export function useGoalStore() {
	const { database, isLoading, commit } = useLocalDatabase();
	const { goals, milestones, goal_categories: categories } = database;
	return {
		goals,
		milestones,
		categories,
		isLoading,
		addGoal(draft: GoalDraft) {
			const id = createId();
			const goal: GoalRecord = {
				id,
				user_id: database.user.id,
				...draft,
				completed_at: null,
				archived_at: null,
				created_at: new Date().toISOString(),
			};
			commit((current) => ({
				...current,
				goals: [...current.goals, goal],
			}));
			return id;
		},
		updateGoal(id: string, draft: GoalDraft) {
			commit((current) => ({
				...current,
				goals: current.goals.map((goal) =>
					goal.id === id ? { ...goal, ...draft } : goal,
				),
			}));
		},
		setGoalCompleted(id: string, completed: boolean) {
			commit((current) => {
				const goal = current.goals.find((item) => item.id === id);
				if (!goal) return current;
				const completed_at = completed
					? (goal.completed_at ?? new Date().toISOString())
					: null;
				const progress = current.progress_log.filter(
					(item) =>
						!(
							item.kind === "goal_completed" &&
							item.source_id === id
						),
				);
				return {
					...current,
					goals: current.goals.map((item) =>
						item.id === id ? { ...item, completed_at } : item,
					),
					progress_log: completed
						? [
								...progress,
								{
									id: createId(),
									user_id: goal.user_id,
									kind: "goal_completed",
									source_id: id,
									local_date:
										getClientDateContext().currentDate,
								},
							]
						: progress,
				};
			});
		},
		archiveGoal(id: string, archived: boolean) {
			commit((current) => ({
				...current,
				goals: current.goals.map((goal) =>
					goal.id === id
						? {
								...goal,
								archived_at: archived
									? new Date().toISOString()
									: null,
							}
						: goal,
				),
			}));
		},
		deleteGoal(id: string) {
			commit((current) => {
				const milestoneIds = new Set(
					current.milestones
						.filter((milestone) => milestone.goal_id === id)
						.map((milestone) => milestone.id),
				);
				return {
					...current,
					goals: current.goals.filter((goal) => goal.id !== id),
					milestones: current.milestones.filter(
						(milestone) => milestone.goal_id !== id,
					),
					tasks: current.tasks.map((task) => ({
						...task,
						...(task.goal_id === id ? { goal_id: null } : {}),
						...(task.milestone_id &&
						milestoneIds.has(task.milestone_id)
							? { milestone_id: null }
							: {}),
					})),
					progress_log: current.progress_log.filter(
						(item) =>
							item.source_id !== id &&
							!milestoneIds.has(item.source_id),
					),
					notifications: current.notifications.filter(
						(item) =>
							item.goal_id !== id &&
							(!item.milestone_id ||
								!milestoneIds.has(item.milestone_id)),
					),
				};
			});
		},
		addMilestone(goalId: string, draft: MilestoneDraft) {
			const id = createId();
			const milestone: MilestoneRecord = {
				id,
				goal_id: goalId,
				...draft,
				completed_at: null,
			};
			commit((current) => ({
				...current,
				milestones: [...current.milestones, milestone],
			}));
			return id;
		},
		updateMilestone(id: string, draft: MilestoneDraft) {
			commit((current) => ({
				...current,
				milestones: current.milestones.map((milestone) =>
					milestone.id === id
						? { ...milestone, ...draft }
						: milestone,
				),
			}));
		},
		setMilestoneCompleted(id: string, completed: boolean) {
			commit((current) => {
				const milestone = current.milestones.find(
					(item) => item.id === id,
				);
				if (!milestone) return current;
				const completed_at = completed
					? (milestone.completed_at ?? new Date().toISOString())
					: null;
				const progress = current.progress_log.filter(
					(item) =>
						!(
							item.kind === "milestone_completed" &&
							item.source_id === id
						),
				);
				const user = current.goals.find(
					(goal) => goal.id === milestone.goal_id,
				);
				return {
					...current,
					milestones: current.milestones.map((item) =>
						item.id === id ? { ...item, completed_at } : item,
					),
					progress_log:
						completed && user
							? [
									...progress,
									{
										id: createId(),
										user_id: user.user_id,
										kind: "milestone_completed",
										source_id: id,
										local_date:
											getClientDateContext().currentDate,
									},
								]
							: progress,
				};
			});
		},
		deleteMilestone(id: string) {
			commit((current) => ({
				...current,
				milestones: current.milestones.filter(
					(milestone) => milestone.id !== id,
				),
				tasks: current.tasks.map((task) =>
					task.milestone_id === id
						? { ...task, milestone_id: null }
						: task,
				),
				notifications: current.notifications.filter(
					(item) => item.milestone_id !== id,
				),
				progress_log: current.progress_log.filter(
					(item) => item.source_id !== id,
				),
			}));
		},
		addCategory(name: string) {
			const category: GoalCategoryRecord = {
				id: createId(),
				user_id: database.user.id,
				name,
			};
			commit((current) => ({
				...current,
				goal_categories: [...current.goal_categories, category],
			}));
			return category.id;
		},
		renameCategory(id: string, name: string) {
			commit((current) => ({
				...current,
				goal_categories: current.goal_categories.map((category) =>
					category.id === id &&
					category.name.trim().toLowerCase() !== "miscellaneous"
						? { ...category, name }
						: category,
				),
			}));
		},
		deleteCategory(id: string) {
			commit((current) => {
				const category = current.goal_categories.find(
					(item) => item.id === id,
				);
				if (
					!category ||
					category.name.trim().toLowerCase() === "miscellaneous"
				)
					return current;
				const fallback =
					current.goal_categories.find(
						(item) =>
							item.name.trim().toLowerCase() === "miscellaneous",
					) ?? current.goal_categories.find((item) => item.id !== id);
				return {
					...current,
					goal_categories: current.goal_categories.filter(
						(item) => item.id !== id,
					),
					goals: current.goals.map((goal) =>
						goal.category_id === id
							? { ...goal, category_id: fallback?.id ?? null }
							: goal,
					),
				};
			});
		},
	};
}
