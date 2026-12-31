import { useMemo } from "react";
import { useHabitStore, type HabitRecord } from "../store/HabitStoreProvider";
import { useBannerMessage } from "@/lib/messages/useBannerMessage";

export const HABIT_TODAY = dateKey(new Date());
export const HABIT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const HABIT_DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function parseDate(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}
export function isScheduled(habit: HabitRecord, date: Date) {
  return habit.frequency !== "specific_days" || !!habit.days_of_week?.includes(HABIT_DAY_KEYS[date.getDay()]);
}
export function habitFrequencyLabel(habit: HabitRecord) {
  if (habit.frequency === "specific_days") return habit.days_of_week?.map((key) => HABIT_DAYS[HABIT_DAY_KEYS.indexOf(key)]).join(", ") ?? "Specific days";
  return habit.frequency === "weekly" ? "Weekly" : "Daily";
}

export function useHabitsViewModel() {
  const { habits, logs } = useHabitStore();
  const bannerMessage = useBannerMessage("habits");
  const items = useMemo(() => habits.map((habit) => {
    const completedLogs = logs.filter((log) => log.habit_id === habit.id && log.status === "completed");
    let streak = 0;
    let cursor = parseDate(HABIT_TODAY);
    while (true) {
      if (isScheduled(habit, cursor) && completedLogs.some((log) => log.scheduled_date === dateKey(cursor))) streak++;
      else if (isScheduled(habit, cursor)) break;
      cursor.setDate(cursor.getDate() - 1);
      if (streak > 370) break;
    }
    const dueDates: Date[] = [];
    const start = parseDate(HABIT_TODAY);
    start.setDate(start.getDate() - 29);
    for (let d = new Date(start); d <= parseDate(HABIT_TODAY); d.setDate(d.getDate() + 1)) if (isScheduled(habit, d)) dueDates.push(new Date(d));
    const completed = dueDates.filter((d) => completedLogs.some((log) => log.scheduled_date === dateKey(d))).length;
    const percentage = dueDates.length ? Math.round(completed / dueDates.length * 100) : 0;
    const weekStart = parseDate(HABIT_TODAY);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const week = Array.from({ length: 7 }, (_, index) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + index);
      const key = dateKey(d);
      const log = logs.find((item) => item.habit_id === habit.id && item.scheduled_date === key);
      const scheduled = isScheduled(habit, d);
      return { date: key, scheduled, completed: log?.status === "completed", missed: log?.status === "missed" || (!log && scheduled && key < HABIT_TODAY), isToday: key === HABIT_TODAY, future: key > HABIT_TODAY };
    });
    return { ...habit, percentage, streak, week };
  }), [habits, logs]);
  return { habits: items, bannerMessage };
}
