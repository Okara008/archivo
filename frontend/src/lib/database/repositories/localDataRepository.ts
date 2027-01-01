import { and, eq, gte, isNull, lte } from "drizzle-orm";
import { database } from "../client";
import { assertIsoTimestamp, assertLocalDate, createId, nowIso } from "../dates";
import { appSettings, events, goals, milestones, notifications, profile, progressLog, tasks, type AppSettings, type Event, type NewEvent, type NewNotification, type Notification, type Profile } from "../schema";

export type UpcomingDeadline = { id: string; kind: "task" | "goal" | "milestone" | "event"; title: string; at: string; parentTitle?: string };
export type ProgressPeriod = "day" | "week" | "month";

export async function listEvents(): Promise<Event[]> {
  return database.select().from(events);
}

export async function createEvent(input: Omit<NewEvent, "id">): Promise<Event> {
  assertEventDateAndTime(input.startDate, input.startTime);
  if (input.stoppedOn) assertLocalDate(input.stoppedOn, "stoppedOn");
  const [row] = await database.insert(events).values({ ...input, id: createId() }).returning();
  return row;
}

export async function updateEvent(id: string, changes: Partial<Omit<NewEvent, "id">>) {
  if (changes.stoppedOn) assertLocalDate(changes.stoppedOn, "stoppedOn");
  if (changes.startDate || changes.startTime) {
    const [current] = await database.select({ startDate: events.startDate, startTime: events.startTime }).from(events).where(eq(events.id, id)).limit(1);
    if (!current) throw new Error(`Event ${id} does not exist.`);
    assertEventDateAndTime(changes.startDate ?? current.startDate, changes.startTime ?? current.startTime);
  }
  await database.update(events).set(changes).where(eq(events.id, id));
}

export async function deleteEvent(id: string) {
  await database.delete(events).where(eq(events.id, id));
}

export async function getUpcomingDeadlines(from: string, to: string): Promise<UpcomingDeadline[]> {
  assertLocalDate(from, "from");
  assertLocalDate(to, "to");
  if (from > to) throw new Error("from must be on or before to.");
  const [taskRows, goalRows, milestoneRows, eventRows] = await Promise.all([
    database.select().from(tasks).where(and(gte(tasks.deadlineAt, `${from}T00:00:00.000Z`), lte(tasks.deadlineAt, `${to}T23:59:59.999Z`), isNull(tasks.completedAt), isNull(tasks.archivedAt))),
    database.select().from(goals).where(and(gte(goals.deadlineAt, `${from}T00:00:00.000Z`), lte(goals.deadlineAt, `${to}T23:59:59.999Z`), isNull(goals.completedAt), isNull(goals.archivedAt))),
    database.select({ milestone: milestones, goalTitle: goals.title }).from(milestones).innerJoin(goals, eq(milestones.goalId, goals.id))
      .where(and(gte(milestones.deadlineAt, `${from}T00:00:00.000Z`), lte(milestones.deadlineAt, `${to}T23:59:59.999Z`), isNull(milestones.completedAt), isNull(goals.archivedAt))),
    database.select().from(events),
  ]);
  const deadlines: UpcomingDeadline[] = [
    ...taskRows.map((task) => ({ id: task.id, kind: "task" as const, title: task.title, at: task.deadlineAt! })),
    ...goalRows.map((goal) => ({ id: goal.id, kind: "goal" as const, title: goal.title, at: goal.deadlineAt! })),
    ...milestoneRows.map(({ milestone, goalTitle }) => ({ id: milestone.id, kind: "milestone" as const, title: milestone.title, at: milestone.deadlineAt!, parentTitle: goalTitle })),
  ];
  for (const event of eventRows) {
    for (const date of eventDatesInRange(event, from, to)) {
      deadlines.push({ id: `${event.id}:${date}`, kind: "event", title: event.title, at: `${date}T${event.startTime}` });
    }
  }
  return deadlines.sort((a, b) => a.at.localeCompare(b.at));
}

export async function getProgressStats(options: { period: ProgressPeriod; from?: string; to?: string }) {
  const entries = await database.select().from(progressLog);
  const filtered = entries.filter((entry) => (!options.from || entry.localDate >= options.from) && (!options.to || entry.localDate <= options.to));
  const groups = new Map<string, Record<string, number> & { total: number }>();
  for (const entry of filtered) {
    const key = options.period === "day" ? entry.localDate : options.period === "month" ? entry.localDate.slice(0, 7) : isoWeekStart(entry.localDate);
    const row = groups.get(key) ?? { total: 0 };
    row.total += 1;
    row[entry.kind] = (row[entry.kind] ?? 0) + 1;
    groups.set(key, row);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([period, counts]) => ({ period, ...counts }));
}

export async function listProgressLog() {
  return database.select().from(progressLog).orderBy(progressLog.localDate);
}

export async function getProfile(): Promise<Profile> {
  const [row] = await database.select().from(profile).where(eq(profile.id, 1)).limit(1);
  return row ?? { id: 1, fullName: "", phoneNumber: "", createdAt: nowIso() };
}

export async function updateProfile(fullName: string, phoneNumber: string): Promise<Profile> {
  const values = { fullName: fullName.trim(), phoneNumber: phoneNumber.trim() };
  const [row] = await database.insert(profile).values({ id: 1, ...values })
    .onConflictDoUpdate({ target: profile.id, set: values }).returning();
  return row;
}

export async function getAppSettings(): Promise<AppSettings> {
  const [row] = await database.select().from(appSettings).where(eq(appSettings.id, 1)).limit(1);
  return row ?? {
    id: 1, quietStart: null, quietEnd: null, notifyTasks: true, notifyGoals: true, notifyMilestones: true, notifyEvents: true,
    taskRemindMins: 60, goalRemindMins: 1440, milestoneRemindMins: 1440, eventRemindMins: 30, habitRemindTime: "08:00",
  };
}

export async function updateAppSettings(changes: Partial<Omit<AppSettings, "id" | "createdAt">>): Promise<AppSettings> {
  const current = await getAppSettings();
  if (Object.keys(changes).length === 0) return current;
  const [row] = await database.insert(appSettings).values({ ...current, ...changes, id: 1 })
    .onConflictDoUpdate({ target: appSettings.id, set: changes }).returning();
  return row;
}

export async function listNotifications(): Promise<Notification[]> {
  return database.select().from(notifications);
}

export async function createNotification(input: Omit<NewNotification, "id">): Promise<Notification> {
  assertIsoTimestamp(input.scheduledFor, "scheduledFor");
  assertIsoTimestamp(input.sentAt, "sentAt");
  const [row] = await database.insert(notifications).values({ ...input, id: createId() }).returning();
  return row;
}

export async function markNotificationSent(id: string, sentAt = nowIso()) {
  assertIsoTimestamp(sentAt, "sentAt");
  await database.update(notifications).set({ sentAt }).where(eq(notifications.id, id));
}

export async function deleteNotification(id: string) {
  await database.delete(notifications).where(eq(notifications.id, id));
}

function eventDatesInRange(event: Event, from: string, to: string) {
  const start = parseDate(event.startDate);
  const end = parseDate(to);
  const stop = event.stoppedOn ? parseDate(event.stoppedOn) : end;
  const max = Math.min(end.getTime(), stop.getTime());
  const dates: string[] = [];
  for (let cursor = start; cursor.getTime() <= max; cursor = new Date(cursor.getTime() + 86_400_000)) {
    const current = formatDate(cursor);
    if (current < from || current > to || cursor.getTime() < start.getTime()) continue;
    if (!event.repeatUnit && current !== event.startDate) continue;
    if (event.repeatUnit && !eventOccursOn(event, cursor, start)) continue;
    dates.push(current);
  }
  return dates;
}

function eventOccursOn(event: Event, date: Date, start: Date) {
  const interval = Math.max(1, event.intervalCount);
  const dayDiff = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  if (event.repeatUnit === "day") return dayDiff % interval === 0;
  if (event.repeatUnit === "week") {
    const startWeek = start.getUTCDay();
    const weekDiff = Math.floor((dayDiff + startWeek) / 7);
    const weekDays = event.daysOfWeek?.length ? event.daysOfWeek : [weekdayName(start.getUTCDay())];
    return weekDiff % interval === 0 && weekDays.includes(weekdayName(date.getUTCDay()));
  }
  const monthDiff = (date.getUTCFullYear() - start.getUTCFullYear()) * 12 + date.getUTCMonth() - start.getUTCMonth();
  return monthDiff % interval === 0 && date.getUTCDate() === start.getUTCDate();
}

function isoWeekStart(value: string) {
  const date = parseDate(value);
  const mondayOffset = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - mondayOffset);
  return formatDate(date);
}

function parseDate(value: string) {
  return new Date(`${value.slice(0, 10)}T00:00:00.000Z`);
}

function formatDate(value: Date) {
  return value.toISOString().slice(0, 10);
}

function weekdayName(day: number) {
  return (["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const)[day];
}

function assertEventDateAndTime(date: string, time: string) {
  assertLocalDate(date, "startDate");
  if (!/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(time)) throw new Error("startTime must use HH:mm or HH:mm:ss.");
}
