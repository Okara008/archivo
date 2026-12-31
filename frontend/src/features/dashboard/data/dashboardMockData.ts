import { getClientDateContext } from "@/lib/dateContext";
import type { LocalDatabase } from "@/lib/data/types";

function shiftDate(value: string, days: number) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
function weekdayName(value: string, format: "long" | "short" = "long") {
  return new Date(`${value}T12:00:00Z`).toLocaleDateString("en-US", { weekday: format, timeZone: "UTC" });
}
function formatDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}
function formatTime(value: string) {
  const match = value.match(/T(\d{2}):(\d{2})/);
  if (!match) return "";
  const hour = Number(match[1]);
  return `${hour % 12 || 12}:${match[2]} ${hour >= 12 ? "PM" : "AM"}`;
}
function streakDates(completedDates: Set<string>, currentDate: string) {
  let streak = 0;
  for (let day = currentDate; completedDates.has(day); day = shiftDate(day, -1)) streak += 1;
  return streak;
}
function habitStreak(currentUser: LocalDatabase, habitId: string, frequency: string, daysOfWeek: string[] | null, currentDate: string) {
  const completedDates = new Set(currentUser.habit_logs.filter((entry) => entry.habit_id === habitId && entry.status === "completed").map((entry) => entry.scheduled_date));
  let streak = 0;
  for (let date = currentDate, count = 0; count < 370; date = shiftDate(date, -1), count += 1) {
    const scheduled = frequency !== "specific_days" || Boolean(daysOfWeek?.includes(weekdayName(date, "short").toLowerCase()));
    if (scheduled) { if (!completedDates.has(date)) break; streak += 1; }
  }
  return streak;
}

export function buildDashboardData(currentUser: LocalDatabase) {
  const { currentDate, weeklyPeriodStart, weeklyPeriodEnd } = getClientDateContext();
  const activeTasks = currentUser.tasks.filter((task) => task.archived_at === null && task.parent_task_id === null);
  const completedTasks = activeTasks.filter((task) => task.status === "completed");
  const pendingTasks = activeTasks.filter((task) => task.status !== "completed");
  const scheduledHabits = currentUser.habits.filter((habit) => habit.frequency !== "specific_days" || (habit.days_of_week?.includes(weekdayName(currentDate, "short").toLowerCase()) ?? false));
  const todayHabitLogs = currentUser.habit_logs.filter((entry) => entry.scheduled_date === currentDate && entry.status === "completed");
  const upcoming = [
    ...currentUser.events.filter((event) => event.start_date >= currentDate).map((event) => ({ sortAt: `${event.start_date}T${event.start_time}`, title: event.title, detail: `${formatDate(event.start_date)} · ${formatTime(`${event.start_date}T${event.start_time}`)}` })),
    ...activeTasks.filter((task) => task.status !== "completed" && task.deadline_at && task.deadline_at.slice(0, 10) >= currentDate).map((task) => ({ sortAt: task.deadline_at as string, title: task.title, detail: `Task due ${formatDate(task.deadline_at as string)} · ${formatTime(task.deadline_at as string)}` })),
  ].sort((left, right) => left.sortAt.localeCompare(right.sortAt)).slice(0, 2).map(({ title, detail }) => ({ title, detail }));
  const weeklyTasks = currentUser.tasks.filter((task) => task.parent_task_id === null && task.created_at.slice(0, 10) >= weeklyPeriodStart && task.created_at.slice(0, 10) <= weeklyPeriodEnd);
  const weeklyTasksCompleted = currentUser.progress_log.filter((entry) => entry.kind === "task_completed" && entry.local_date >= weeklyPeriodStart && entry.local_date <= weeklyPeriodEnd).length;
  const completedTaskDates = new Set(currentUser.progress_log.filter((entry) => entry.kind === "task_completed").map((entry) => entry.local_date));
  return {
    userName: currentUser.user.full_name.split(" ")[0],
    dateLabel: `${weekdayName(currentDate)}, ${formatDate(currentDate)}`,
    completedHabits: todayHabitLogs.length,
    totalHabits: scheduledHabits.length,
    tasksCompleted: completedTasks.length,
    tasksPending: pendingTasks.length,
    taskCompletion: activeTasks.length ? Math.round((completedTasks.length / activeTasks.length) * 100) : 0,
    taskStreakDays: streakDates(completedTaskDates, currentDate),
    habitStreakDays: Math.max(0, ...scheduledHabits.map((habit) => habitStreak(currentUser, habit.id, habit.frequency, habit.days_of_week, currentDate))),
    goals: currentUser.goals.filter((goal) => goal.archived_at === null).map((goal) => {
      const milestones = currentUser.milestones.filter((milestone) => milestone.goal_id === goal.id);
      return { title: goal.title, progress: milestones.length ? Math.round((milestones.filter((milestone) => milestone.completed_at !== null).length / milestones.length) * 100) : 0 };
    }),
    habits: scheduledHabits.map((habit) => ({ id: habit.id, title: habit.name, completed: todayHabitLogs.some((entry) => entry.habit_id === habit.id) })),
    upcoming,
    weeklyTasksCompleted,
    weeklyTasksTotal: weeklyTasks.length,
  };
}
