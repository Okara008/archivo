import { createId } from "@/lib/data/localDatabase";
import { useLocalDatabase } from "@/lib/data/useLocalDatabase";
import type { HabitLogRecord, HabitRecord } from "@/lib/data/types";

export type HabitFrequency = HabitRecord["frequency"];
export type { HabitRecord };
export type HabitLog = HabitLogRecord;
export type HabitDraft = Pick<HabitRecord, "name" | "frequency" | "days_of_week" | "target_value" | "target_unit" | "reminder_time">;

export function useHabitStore() {
  const { database, isLoading, commit } = useLocalDatabase();
  const { habits, habit_logs: logs } = database;
  return {
    habits, logs, isLoading,
    addHabit(draft: HabitDraft) {
      const id = createId();
      const habit: HabitRecord = { id, user_id: database.user.id, ...draft, created_at: new Date().toISOString() };
      commit((current) => ({ ...current, habits: [...current.habits, habit] }));
      return id;
    },
    updateHabit(id: string, draft: HabitDraft) { commit((current) => ({ ...current, habits: current.habits.map((habit) => habit.id === id ? { ...habit, ...draft } : habit) })); },
    deleteHabit(id: string) { commit((current) => ({ ...current, habits: current.habits.filter((habit) => habit.id !== id), habit_logs: current.habit_logs.filter((log) => log.habit_id !== id), notifications: current.notifications.filter((item) => item.habit_id !== id) })); },
    toggleCheckIn(habitId: string, date: string) {
      commit((current) => {
        const existing = current.habit_logs.find((log) => log.habit_id === habitId && log.scheduled_date === date);
        if (existing?.status === "completed") return { ...current, habit_logs: current.habit_logs.filter((log) => log.id !== existing.id) };
        if (existing) return { ...current, habit_logs: current.habit_logs.map((log) => log.id === existing.id ? { ...log, status: "completed", checked_at: new Date().toISOString() } : log) };
        const log: HabitLogRecord = { id: createId(), habit_id: habitId, scheduled_date: date, status: "completed", checked_at: new Date().toISOString() };
        return { ...current, habit_logs: [...current.habit_logs, log] };
      });
    },
  };
}
