import { useGoalStore } from "../store/GoalStoreProvider";
import { formatTaskDate } from "@/features/tasks/taskUtils";
import { useBannerMessage } from "@/lib/messages/useBannerMessage";

export type GoalFilter = "active" | "completed" | "archived";

export function useGoalsViewModel(filter: GoalFilter) {
  const { goals, milestones, categories } = useGoalStore();
  const bannerMessage = useBannerMessage("goals");
  const filteredGoals = goals.filter((goal) => {
    if (filter === "archived") return goal.archived_at !== null;
    if (filter === "completed") return goal.completed_at !== null && goal.archived_at === null;
    return goal.completed_at === null && goal.archived_at === null;
  });

  return {
    bannerMessage,
    goals: filteredGoals.map((goal) => {
      const goalMilestones = milestones.filter((milestone) => milestone.goal_id === goal.id);
      const completedMilestones = goalMilestones.filter((milestone) => milestone.completed_at !== null).length;
      const progress = goalMilestones.length ? Math.round((completedMilestones / goalMilestones.length) * 100) : 0;
      return {
        ...goal,
        categoryName: categories.find((category) => category.id === goal.category_id)?.name ?? "No category",
        completedMilestones,
        totalMilestones: goalMilestones.length,
        progress,
        deadlineLabel: formatTaskDate(goal.deadline_at),
      };
    }),
  };
}
