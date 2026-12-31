import currentUser from "@/lib/mock/currentUser.json";
import { getClientDateContext } from "@/lib/dateContext";

const { currentDate, weeklyPeriodStart, weeklyPeriodEnd } = getClientDateContext();

function dateOnly(value: string) {
  return value.slice(0, 10);
}

function shiftDate(value: string, days: number) {
  const date = new Date(`${value}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function weekdayName(value: string, format: "long" | "short" = "long") {
  return new Date(`${value}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: format,
    timeZone: "UTC",
  });
}

function formatDate(value: string) {
  const [year, month, day] = dateOnly(value).split("-");
  return `${day}/${month}/${year}`;
}

function formatTime(value: string) {
  const match = value.match(/T(\d{2}):(\d{2})/);
  if (!match) return "";
  const hour = Number(match[1]);
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${match[2]} ${suffix}`;
}

function taskStreak() {
  const completedDates = new Set(
    currentUser.progress_log
      .filter((entry) => entry.kind === "task_completed")
      .map((entry) => entry.local_date),
  );
  let streak = 0;
  let date = currentDate;
  while (completedDates.has(date)) {
    streak += 1;
    date = shiftDate(date, -1);
  }
  return streak;
}

function habitStreak(habitId: number, frequency: string, daysOfWeek: string[] | null) {
  const completedDates = new Set(
    currentUser.habit_logs
      .filter((entry) => entry.habit_id === habitId && entry.status === "completed")
      .map((entry) => entry.scheduled_date),
  );
  let streak = 0;
  let date = currentDate;
  for (let checkedDays = 0; checkedDays < 370; checkedDays += 1) {
    const day = weekdayName(date, "short").toLowerCase();
    const isScheduled = frequency !== "specific_days" || Boolean(daysOfWeek?.includes(day));
    if (isScheduled) {
      if (!completedDates.has(date)) break;
      streak += 1;
    }
    date = shiftDate(date, -1);
  }
  return streak;
}

const activeTasks = currentUser.tasks.filter(
  (task) => task.archived_at === null && task.parent_task_id === null,
);
const completedTasks = activeTasks.filter((task) => task.status === "completed");
const pendingTasks = activeTasks.filter((task) => task.status !== "completed");

const scheduledHabits = currentUser.habits.filter((habit) => {
  if (habit.frequency !== "specific_days") return true;
  return habit.days_of_week?.includes(weekdayName(currentDate, "short").toLowerCase()) ?? false;
});

const todayHabitLogs = currentUser.habit_logs.filter(
  (entry) => entry.scheduled_date === currentDate && entry.status === "completed",
);

const upcoming = [
  ...currentUser.events
    .filter((event) => event.start_date >= currentDate)
    .map((event) => ({
      sortAt: `${event.start_date}T${event.start_time}`,
      title: event.title,
      detail: `${formatDate(event.start_date)} Â· ${formatTime(`${event.start_date}T${event.start_time}`)}`,
    })),
  ...activeTasks
    .filter((task) => task.status !== "completed" && task.deadline_at && dateOnly(task.deadline_at) >= currentDate)
    .map((task) => ({
      sortAt: task.deadline_at as string,
      title: task.title,
      detail: `Task due ${formatDate(task.deadline_at as string)} Â· ${formatTime(task.deadline_at as string)}`,
    })),
]
  .sort((left, right) => left.sortAt.localeCompare(right.sortAt))
  .slice(0, 2)
  .map(({ title, detail }) => ({ title, detail }));

const milestonesByGoal = new Map<number, typeof currentUser.milestones>();
for (const milestone of currentUser.milestones) {
  milestonesByGoal.set(milestone.goal_id, [
    ...(milestonesByGoal.get(milestone.goal_id) ?? []),
    milestone,
  ]);
}

const weeklyTasks = currentUser.tasks.filter((task) => {
  const createdDate = dateOnly(task.created_at);
  return task.parent_task_id === null &&
    createdDate >= weeklyPeriodStart &&
    createdDate <= weeklyPeriodEnd;
});
const weeklyCompletedTaskCount = currentUser.progress_log.filter(
  (entry) =>
    entry.kind === "task_completed" &&
    entry.local_date >= weeklyPeriodStart &&
    entry.local_date <= weeklyPeriodEnd,
).length;

const currentUserMockData = {
  userName: currentUser.user.full_name.split(" ")[0],
  dateLabel: `${weekdayName(currentDate)}, ${formatDate(currentDate)}`,
  completedHabits: todayHabitLogs.length,
  totalHabits: scheduledHabits.length,
  tasksCompleted: completedTasks.length,
  tasksPending: pendingTasks.length,
  taskCompletion: activeTasks.length
    ? Math.round((completedTasks.length / activeTasks.length) * 100)
    : 0,
  taskStreakDays: taskStreak(),
  habitStreakDays: Math.max(
    0,
    ...scheduledHabits.map((habit) =>
      habitStreak(habit.id, habit.frequency, habit.days_of_week),
    ),
  ),
  goals: currentUser.goals
    .filter((goal) => goal.archived_at === null)
    .map((goal) => {
      const milestones = milestonesByGoal.get(goal.id) ?? [];
      const completedCount = milestones.filter((milestone) => milestone.completed_at !== null).length;
      return {
        title: goal.title,
        progress: milestones.length ? Math.round((completedCount / milestones.length) * 100) : 0,
      };
    }),
  habits: scheduledHabits.map((habit) => ({
    title: habit.name,
    completed: todayHabitLogs.some((entry) => entry.habit_id === habit.id),
  })),
  upcoming,
  weeklyTasksCompleted: weeklyCompletedTaskCount,
  weeklyTasksTotal: weeklyTasks.length,
};

export default currentUserMockData;

