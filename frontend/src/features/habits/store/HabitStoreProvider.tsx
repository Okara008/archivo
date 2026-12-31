import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import currentUser from "@/lib/mock/currentUser.json";

export type HabitFrequency = "daily" | "weekly" | "specific_days";
export type HabitRecord = {
  id: number;
  user_id: number;
  name: string;
  frequency: HabitFrequency;
  days_of_week: string[] | null;
  target_value: number | null;
  target_unit: string | null;
  reminder_time: string | null;
  created_at: string;
};
export type HabitLog = { habit_id: number; scheduled_date: string; status: "completed" | "missed"; checked_at: string | null };
export type HabitDraft = Pick<HabitRecord, "name" | "frequency" | "days_of_week" | "target_value" | "target_unit" | "reminder_time">;
type HabitStoreValue = {
  habits: HabitRecord[];
  logs: HabitLog[];
  addHabit: (draft: HabitDraft) => number;
  updateHabit: (id: number, draft: HabitDraft) => void;
  deleteHabit: (id: number) => void;
  toggleCheckIn: (habitId: number, date: string) => void;
};

const HabitStoreContext = createContext<HabitStoreValue | null>(null);
const seededHabits = currentUser.habits as HabitRecord[];

export function HabitStoreProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<HabitRecord[]>(() => seededHabits.map((habit) => ({ ...habit, reminder_time: "08:00:00" })));
  const [logs, setLogs] = useState<HabitLog[]>(() => currentUser.habit_logs as HabitLog[]);
  const nextId = useRef(Math.max(0, ...seededHabits.map((habit) => habit.id)) + 1);
  const value = useMemo<HabitStoreValue>(() => ({
    habits,
    logs,
    addHabit(draft) {
      const id = nextId.current++;
      setHabits((items) => [...items, { id, user_id: currentUser.user.id, ...draft, created_at: new Date().toISOString() }]);
      return id;
    },
    updateHabit(id, draft) { setHabits((items) => items.map((habit) => habit.id === id ? { ...habit, ...draft } : habit)); },
    deleteHabit(id) {
      setHabits((items) => items.filter((habit) => habit.id !== id));
      setLogs((items) => items.filter((log) => log.habit_id !== id));
    },
    toggleCheckIn(habitId, date) {
      setLogs((items) => {
        const existing = items.find((log) => log.habit_id === habitId && log.scheduled_date === date);
        if (existing?.status === "completed") return items.filter((log) => log !== existing);
        if (existing) return items.map((log) => log === existing ? { ...log, status: "completed", checked_at: new Date().toISOString() } : log);
        return [...items, { habit_id: habitId, scheduled_date: date, status: "completed", checked_at: new Date().toISOString() }];
      });
    },
  }), [habits, logs]);
  return <HabitStoreContext.Provider value={value}>{children}</HabitStoreContext.Provider>;
}

export function useHabitStore() {
  const value = useContext(HabitStoreContext);
  if (!value) throw new Error("useHabitStore must be used inside HabitStoreProvider");
  return value;
}
