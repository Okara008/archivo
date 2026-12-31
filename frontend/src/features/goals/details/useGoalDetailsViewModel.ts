import { useGoalStore } from "../store/GoalStoreProvider";
import { useTaskStore } from "@/features/tasks/store/TaskStoreProvider";
import { formatTaskDate } from "@/features/tasks/taskUtils";

export function useGoalDetailsViewModel(goalId: string | undefined) {
  const goalStore = useGoalStore();
  const taskStore = useTaskStore();
  const goal = goalStore.goals.find((item) => String(item.id) === goalId);
  if (!goal) return { goal: null, milestones: [], linkedTasks: [], progress: 0, categoryName: "No category", deadlineLabel: "No deadline" };

  const milestones = goalStore.milestones
    .filter((milestone) => milestone.goal_id === goal.id)
    .map((milestone) => ({
      ...milestone,
      taskCount: taskStore.tasks.filter((task) => task.milestone_id === milestone.id && task.parent_task_id === null).length,
      deadlineLabel: formatTaskDate(milestone.deadline_at),
    }));
  const completedCount = milestones.filter((milestone) => milestone.completed_at !== null).length;

  return {
    goal,
    milestones,
    linkedTasks: taskStore.tasks.filter((task) => task.goal_id === goal.id && task.parent_task_id === null && task.archived_at === null),
    progress: milestones.length ? Math.round((completedCount / milestones.length) * 100) : 0,
    completedCount,
    categoryName: goalStore.categories.find((category) => category.id === goal.category_id)?.name ?? "No category",
    deadlineLabel: formatTaskDate(goal.deadline_at),
  };
}
