import { useMemo } from "react";
import { useGoalStore } from "@/features/goals/store/GoalStoreProvider";
import { useTaskStore } from "@/features/tasks/store/TaskStoreProvider";
import { useCalendarStore } from "../store/CalendarStoreProvider";
import { parseCalendarDate, toCalendarDate } from "../components/CalendarDateTimeFields";

export type CalendarItemKind = "event" | "task" | "milestone" | "goal";
export type CalendarItem = { key: string; kind: CalendarItemKind; id: number; title: string; date: string; time: string | null };
function shiftDate(date: string, days: number) { const value = parseCalendarDate(date); value.setDate(value.getDate() + days); return toCalendarDate(value); }
function eventDates(event: ReturnType<typeof useCalendarStore>["events"][number], start: string, end: string) {
  const dates: string[] = [];
  const eventDate = parseCalendarDate(event.start_date);
  if (!event.repeat_unit) return event.start_date >= start && event.start_date <= end ? [event.start_date] : dates;
  const interval = Math.max(1, event.interval_count || 1);
  const limit = parseCalendarDate(end);
  for (let d = new Date(eventDate); d <= limit; d.setDate(d.getDate() + 1)) {
    const dayDiff = Math.floor((d.getTime() - eventDate.getTime()) / 86400000);
    const isMatch = event.repeat_unit === "day" ? dayDiff % interval === 0
      : event.repeat_unit === "week" ? Math.floor(dayDiff / 7) % interval === 0 && (!event.days_of_week?.length || event.days_of_week.includes(["sun", "mon", "tue", "wed", "thu", "fri", "sat"][d.getDay()]))
        : d.getDate() === eventDate.getDate() && ((d.getFullYear() - eventDate.getFullYear()) * 12 + d.getMonth() - eventDate.getMonth()) % interval === 0;
    const key = toCalendarDate(d);
    if (isMatch && key >= start && key <= end && (!event.stopped_on || key <= event.stopped_on)) dates.push(key);
  }
  return dates;
}
function deadlineDate(value: string | null) { return value ? value.slice(0, 10) : null; }
function deadlineTime(value: string | null) { return value ? value.slice(11, 19) : null; }

export function useCalendarViewModel(start: string, end: string) {
  const { events } = useCalendarStore();
  const { tasks } = useTaskStore();
  const { goals, milestones } = useGoalStore();
  return useMemo(() => {
    const items: CalendarItem[] = [];
    for (const event of events) for (const date of eventDates(event, start, end)) items.push({ key: `event-${event.id}-${date}`, kind: "event", id: event.id, title: event.title, date, time: event.start_time });
    for (const task of tasks) {
      const date = deadlineDate(task.deadline_at);
      if (date && date >= start && date <= end && task.status !== "completed" && !task.archived_at) items.push({ key: `task-${task.id}`, kind: "task", id: task.id, title: task.title, date, time: deadlineTime(task.deadline_at) });
    }
    for (const milestone of milestones) {
      const date = deadlineDate(milestone.deadline_at);
      if (date && date >= start && date <= end) items.push({ key: `milestone-${milestone.id}`, kind: "milestone", id: milestone.id, title: milestone.title, date, time: deadlineTime(milestone.deadline_at) });
    }
    for (const goal of goals) {
      const date = deadlineDate(goal.deadline_at);
      if (date && date >= start && date <= end && !goal.archived_at) items.push({ key: `goal-${goal.id}`, kind: "goal", id: goal.id, title: goal.title, date, time: deadlineTime(goal.deadline_at) });
    }
    return items.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""));
  }, [events, tasks, goals, milestones, start, end]);
}

export function monthGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(month.getFullYear(), month.getMonth(), 1 - first.getDay());
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cellCount = Math.ceil((first.getDay() + daysInMonth) / 7) * 7;
  return Array.from({ length: cellCount }, (_, index) => { const date = new Date(start); date.setDate(start.getDate() + index); return date; });
}
export function formatDateHeading(dateKey: string) {
  return parseCalendarDate(dateKey).toLocaleDateString("en-GB", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
}
export function formatShortDate(dateKey: string) {
  const d = parseCalendarDate(dateKey);
  return `${d.toLocaleDateString("en", { weekday: "short" })} ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
}
export function formatTime(value: string | null) {
  if (!value) return "";
  const [hourText = "00", minute = "00"] = value.split(":");
  const hour = Number(hourText);
  return `${hour % 12 || 12}:${minute} ${hour >= 12 ? "PM" : "AM"}`;
}
export const CALENDAR_TODAY = "2026-12-16";
