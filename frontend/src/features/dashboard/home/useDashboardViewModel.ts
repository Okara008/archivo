import dashboardMockData from "../data/dashboardMockData";

export function useDashboardViewModel() {
  const data = dashboardMockData;
  const isEmpty =
    data.goals.length === 0 &&
    data.habits.length === 0 &&
    data.tasksCompleted + data.tasksPending === 0;

  return {
    data,
    isEmpty,
    weeklyProgress: data.weeklyTasksTotal
      ? Math.round((data.weeklyTasksCompleted / data.weeklyTasksTotal) * 100)
      : 0,
  };
}
