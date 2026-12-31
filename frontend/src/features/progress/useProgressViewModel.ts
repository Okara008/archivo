import { useMemo } from "react";
import currentUser from "@/lib/mock/currentUser.json";
import { isOverdue } from "@/features/tasks/taskUtils";
import { useTaskStore } from "@/features/tasks/store/TaskStoreProvider";
import { useGoalStore } from "@/features/goals/store/GoalStoreProvider";
import { getClientDateContext } from "@/lib/dateContext";

export type ProgressPeriod = "daily" | "weekly" | "monthly";
type ProgressEntry = { kind: string; source_id: number; local_date: string };
const entries = currentUser.progress_log as ProgressEntry[];
export const PROGRESS_TODAY = getClientDateContext().currentDate;
export function progressDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
export function progressParseDate(value: string) { const [year, month, day] = value.split("-").map(Number); return new Date(year, month - 1, day); }
export function addProgressDays(value: string, amount: number) { const date = progressParseDate(value); date.setDate(date.getDate() + amount); return progressDate(date); }
export function progressRange(period: ProgressPeriod, anchor: string) {
  const date = progressParseDate(anchor);
  if (period === "daily") return { start: anchor, end: anchor };
  if (period === "monthly") return { start: progressDate(new Date(date.getFullYear(), date.getMonth(), 1)), end: progressDate(new Date(date.getFullYear(), date.getMonth() + 1, 0)) };
  const start = new Date(date); start.setDate(date.getDate() - date.getDay());
  return { start: progressDate(start), end: addProgressDays(progressDate(start), 6) };
}
export function displayProgressDate(value: string) { const [year, month, day] = value.split("-"); return `${day}/${month}/${year}`; }
export function displayRange(period: ProgressPeriod, anchor: string) {
  const range = progressRange(period, anchor);
  if (period === "daily") return progressParseDate(anchor).toLocaleDateString("en-GB", { weekday: "long" }) + `, ${displayProgressDate(anchor)}`;
  return `${displayProgressDate(range.start)} – ${displayProgressDate(range.end)}`;
}

export function useProgressViewModel(period: ProgressPeriod, anchor: string) {
  const { tasks } = useTaskStore(); const { goals, milestones } = useGoalStore();
  return useMemo(() => {
    const range = progressRange(period, anchor);
    const dailyEntries = entries.filter((entry) => entry.kind === "task_completed" && entry.local_date >= range.start && entry.local_date <= range.end);
    const chartDays = period === "daily" ? [anchor] : period === "weekly" ? Array.from({ length: 7 }, (_, index) => addProgressDays(range.start, index)) : Array.from({ length: 5 }, (_, index) => addProgressDays(range.start, index * 7));
    const chart = chartDays.map((date, index) => {
      const end = period === "monthly" ? (index === 4 ? range.end : addProgressDays(date, 6)) : date;
      const value = dailyEntries.filter((entry) => entry.local_date >= date && entry.local_date <= end).length;
      return { label: period === "weekly" ? progressParseDate(date).toLocaleDateString("en", { weekday: "short" }) : period === "monthly" ? String(progressParseDate(date).getDate()) : progressParseDate(date).toLocaleDateString("en", { weekday: "short" }), value };
    });
    const uniqueCompletedTasks = new Set(entries.filter((entry) => entry.kind === "task_completed").map((entry) => entry.source_id));
    tasks.filter((task) => task.status === "completed").forEach((task) => uniqueCompletedTasks.add(task.id));
    const completedGoals = goals.filter((goal) => !!goal.completed_at).length;
    const completedMilestones = milestones.filter((milestone) => !!milestone.completed_at).length;
    const archivedGoals = goals.filter((goal) => !!goal.archived_at).length;
    const overdueTasks = tasks.filter((task) => isOverdue(task)).length;
    const completedDates = new Set(entries.filter((entry) => entry.kind === "task_completed").map((entry) => entry.local_date));
    tasks.filter((task) => !!task.completed_at).forEach((task) => completedDates.add(task.completed_at!.slice(0, 10)));
    let taskStreak = 0;
    for (let day = PROGRESS_TODAY; completedDates.has(day); day = addProgressDays(day, -1)) taskStreak++;
    const history = Array.from({ length: 2 }, (_, index) => {
      let start: string; let end: string;
      if (period === "monthly") { const current = progressParseDate(range.start); const month = new Date(current.getFullYear(), current.getMonth() - index - 1, 1); start = progressDate(month); end = progressDate(new Date(month.getFullYear(), month.getMonth() + 1, 0)); }
      else { const endDate = progressParseDate(range.start); endDate.setDate(endDate.getDate() - index * 7 - 1); end = progressDate(endDate); start = addProgressDays(end, -6); }
      const count = entries.filter((entry) => entry.kind === "task_completed" && entry.local_date >= start && entry.local_date <= end).length;
      return { start, end, count };
    });
    return { chart, tasksDone: uniqueCompletedTasks.size, completedGoals, completedMilestones, archivedGoals, overdueTasks, taskStreak, history, periodTaskCount: dailyEntries.length };
  }, [period, anchor, tasks, goals, milestones]);
}
