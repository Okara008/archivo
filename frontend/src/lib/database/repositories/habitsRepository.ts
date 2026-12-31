import { and, eq } from "drizzle-orm";
import { database } from "../client";
import { assertLocalDate, createId, localDate, nowIso } from "../dates";
import { habitLogs, habits, type Habit, type HabitLog, type NewHabit } from "../schema";

export type HabitForDate = Habit & { scheduled: boolean; log: HabitLog | null };

export async function listHabitsForDate(date = localDate()): Promise<HabitForDate[]> {
  const rows = await database.select().from(habits);
  const logs = await database.select().from(habitLogs).where(eq(habitLogs.scheduledDate, date));
  const byHabit = new Map(logs.map((log) => [log.habitId, log]));
  const weekday = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][new Date(`${date}T12:00:00`).getDay()];
  return rows.map((habit) => ({
    ...habit,
    scheduled: habit.frequency === "daily" || (habit.frequency === "weekly" && !habit.daysOfWeek?.length
      ? new Date(`${date}T12:00:00`).getDay() === new Date(habit.createdAt).getDay()
      : Boolean(habit.daysOfWeek?.includes(weekday as NonNullable<Habit["daysOfWeek"]>[number]))),
    log: byHabit.get(habit.id) ?? null,
  }));
}

export async function getHabit(id: string): Promise<Habit | null> {
  const [row] = await database.select().from(habits).where(eq(habits.id, id)).limit(1);
  return row ?? null;
}

export async function createHabit(input: Omit<NewHabit, "id" | "createdAt">): Promise<Habit> {
  const [row] = await database.insert(habits).values({ ...input, id: createId() }).returning();
  return row;
}

export async function updateHabit(id: string, changes: Partial<Omit<NewHabit, "id" | "createdAt">>) {
  await database.update(habits).set(changes).where(eq(habits.id, id));
}

export async function setHabitLog(habitId: string, scheduledDate: string, status: HabitLog["status"] | null) {
  assertLocalDate(scheduledDate, "scheduledDate");
  if (!status) {
    await database.delete(habitLogs).where(and(eq(habitLogs.habitId, habitId), eq(habitLogs.scheduledDate, scheduledDate)));
    return;
  }
  await database.insert(habitLogs).values({
    habitId,
    scheduledDate,
    status,
    checkedAt: status === "completed" ? nowIso() : null,
  }).onConflictDoUpdate({
    target: [habitLogs.habitId, habitLogs.scheduledDate],
    set: { status, checkedAt: status === "completed" ? nowIso() : null },
  });
}

export async function listHabitLogs(habitId: string): Promise<HabitLog[]> {
  return database.select().from(habitLogs).where(eq(habitLogs.habitId, habitId));
}

/** Habits are permanently removed; they are never archived. */
export async function deleteHabit(id: string) {
  await database.delete(habits).where(eq(habits.id, id));
}
