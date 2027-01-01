import { sql } from "drizzle-orm";
import {
  type AnySQLiteColumn,
  check,
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
export type Weekday = (typeof weekdays)[number];
export type RecurrenceUnit = "day" | "week" | "month";
export type Priority = "low" | "medium" | "high";

export const goalCategories = sqliteTable("goal_categories", {
  id: text("id").primaryKey().notNull(),
  name: text("name").notNull().unique(),
});

export const goals = sqliteTable("goals", {
  id: text("id").primaryKey().notNull(),
  categoryId: text("category_id").references(() => goalCategories.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description"),
  term: text("term", { enum: ["short", "long"] }).notNull(),
  priority: text("priority", { enum: ["low", "medium", "high"] }).notNull().default("medium"),
  deadlineAt: text("deadline_at"),
  completedAt: text("completed_at"),
  archivedAt: text("archived_at"),
  createdAt: text("created_at").notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
}, (table) => [
  check("goals_term_check", sql`${table.term} in ('short', 'long')`),
  check("goals_priority_check", sql`${table.priority} in ('low', 'medium', 'high')`),
  index("goals_category_id_idx").on(table.categoryId),
  index("goals_deadline_at_idx").on(table.deadlineAt),
]);

export const milestones = sqliteTable("milestones", {
  id: text("id").primaryKey().notNull(),
  goalId: text("goal_id").notNull().references(() => goals.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  deadlineAt: text("deadline_at"),
  completedAt: text("completed_at"),
}, (table) => [index("milestones_goal_id_idx").on(table.goalId), index("milestones_deadline_at_idx").on(table.deadlineAt)]);

export const taskCategories = sqliteTable("task_categories", {
  id: text("id").primaryKey().notNull(),
  name: text("name").notNull().unique(),
});

export const taskRecurrences = sqliteTable("task_recurrences", {
  id: text("id").primaryKey().notNull(),
  unit: text("unit", { enum: ["day", "week", "month"] }).notNull(),
  intervalCount: integer("interval_count").notNull().default(1),
  daysOfWeek: text("days_of_week", { mode: "json" }).$type<Weekday[] | null>(),
  startsAt: text("starts_at").notNull(),
  nextAt: text("next_at").notNull(),
  stoppedAt: text("stopped_at"),
}, (table) => [
  check("task_recurrences_unit_check", sql`${table.unit} in ('day', 'week', 'month')`),
  check("task_recurrences_interval_check", sql`${table.intervalCount} > 0`),
  index("task_recurrences_next_at_idx").on(table.nextAt),
]);

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey().notNull(),
  categoryId: text("category_id").references(() => taskCategories.id, { onDelete: "set null" }),
  parentTaskId: text("parent_task_id").references((): AnySQLiteColumn => tasks.id, { onDelete: "cascade" }),
  goalId: text("goal_id").references(() => goals.id, { onDelete: "set null" }),
  milestoneId: text("milestone_id").references(() => milestones.id, { onDelete: "set null" }),
  recurrenceId: text("recurrence_id").references(() => taskRecurrences.id, { onDelete: "set null" }),
  occurrenceAt: text("occurrence_at"),
  title: text("title").notNull(),
  description: text("description"),
  priority: text("priority", { enum: ["low", "medium", "high"] }).notNull().default("medium"),
  status: text("status", { enum: ["todo", "in_progress", "completed"] }).notNull().default("todo"),
  deadlineAt: text("deadline_at"),
  completedAt: text("completed_at"),
  archivedAt: text("archived_at"),
  createdAt: text("created_at").notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
}, (table) => [
  check("tasks_priority_check", sql`${table.priority} in ('low', 'medium', 'high')`),
  check("tasks_status_check", sql`${table.status} in ('todo', 'in_progress', 'completed')`),
  check("tasks_occurrence_requires_recurrence_check", sql`${table.occurrenceAt} is null or ${table.recurrenceId} is not null`),
  index("tasks_category_id_idx").on(table.categoryId),
  index("tasks_parent_task_id_idx").on(table.parentTaskId),
  index("tasks_goal_id_idx").on(table.goalId),
  index("tasks_milestone_id_idx").on(table.milestoneId),
  index("tasks_status_deadline_idx").on(table.status, table.deadlineAt),
  uniqueIndex("tasks_recurrence_occurrence_unique").on(table.recurrenceId, table.occurrenceAt)
    .where(sql`${table.recurrenceId} is not null and ${table.occurrenceAt} is not null`),
]);

export const taskReminders = sqliteTable("task_reminders", {
  id: text("id").primaryKey().notNull(),
  taskId: text("task_id").notNull().references(() => tasks.id, { onDelete: "cascade" }),
  minutesBefore: integer("minutes_before").notNull(),
}, (table) => [
  check("task_reminders_minutes_check", sql`${table.minutesBefore} >= 0`),
  uniqueIndex("task_reminders_task_minutes_unique").on(table.taskId, table.minutesBefore),
]);

export const events = sqliteTable("events", {
  id: text("id").primaryKey().notNull(),
  title: text("title").notNull(),
  description: text("description"),
  startDate: text("start_date").notNull(),
  startTime: text("start_time").notNull(),
  repeatUnit: text("repeat_unit", { enum: ["day", "week", "month"] }),
  intervalCount: integer("interval_count").notNull().default(1),
  daysOfWeek: text("days_of_week", { mode: "json" }).$type<Weekday[] | null>(),
  stoppedOn: text("stopped_on"),
}, (table) => [
  check("events_repeat_unit_check", sql`${table.repeatUnit} is null or ${table.repeatUnit} in ('day', 'week', 'month')`),
  check("events_interval_check", sql`${table.intervalCount} > 0`),
  index("events_start_date_idx").on(table.startDate),
]);

export const habits = sqliteTable("habits", {
  id: text("id").primaryKey().notNull(),
  name: text("name").notNull(),
  frequency: text("frequency", { enum: ["daily", "weekly", "specific_days"] }).notNull(),
  daysOfWeek: text("days_of_week", { mode: "json" }).$type<Weekday[] | null>(),
  targetValue: real("target_value"),
  targetUnit: text("target_unit"),
  createdAt: text("created_at").notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
}, (table) => [
  check("habits_frequency_check", sql`${table.frequency} in ('daily', 'weekly', 'specific_days')`),
  check("habits_target_value_check", sql`${table.targetValue} is null or ${table.targetValue} > 0`),
]);

export const habitLogs = sqliteTable("habit_logs", {
  habitId: text("habit_id").notNull().references(() => habits.id, { onDelete: "cascade" }),
  scheduledDate: text("scheduled_date").notNull(),
  status: text("status", { enum: ["completed", "missed"] }).notNull(),
  checkedAt: text("checked_at"),
}, (table) => [
  primaryKey({ columns: [table.habitId, table.scheduledDate] }),
  check("habit_logs_status_check", sql`${table.status} in ('completed', 'missed')`),
]);

export const progressLog = sqliteTable("progress_log", {
  kind: text("kind", { enum: ["task_completed", "task_overdue", "milestone_completed", "goal_completed"] }).notNull(),
  sourceId: text("source_id").notNull(),
  localDate: text("local_date").notNull(),
}, (table) => [
  primaryKey({ columns: [table.kind, table.sourceId] }),
  check("progress_log_kind_check", sql`${table.kind} in ('task_completed', 'task_overdue', 'milestone_completed', 'goal_completed')`),
  index("progress_log_local_date_idx").on(table.localDate),
]);

export const notifications = sqliteTable("notifications", {
  id: text("id").primaryKey().notNull(),
  kind: text("kind", { enum: ["reminder", "overdue"] }).notNull(),
  taskId: text("task_id").references(() => tasks.id, { onDelete: "cascade" }),
  goalId: text("goal_id").references(() => goals.id, { onDelete: "cascade" }),
  milestoneId: text("milestone_id").references(() => milestones.id, { onDelete: "cascade" }),
  eventId: text("event_id").references(() => events.id, { onDelete: "cascade" }),
  habitId: text("habit_id").references(() => habits.id, { onDelete: "cascade" }),
  dedupeKey: text("dedupe_key").notNull().unique(),
  scheduledFor: text("scheduled_for").notNull(),
  sentAt: text("sent_at"),
}, (table) => [
  check("notifications_kind_check", sql`${table.kind} in ('reminder', 'overdue')`),
  check("notifications_exactly_one_source_check", sql`(
    (${table.taskId} is not null) + (${table.goalId} is not null) +
    (${table.milestoneId} is not null) + (${table.eventId} is not null) +
    (${table.habitId} is not null)
  ) = 1`),
  index("notifications_scheduled_for_idx").on(table.scheduledFor),
]);

export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey().notNull().default(1),
  fullName: text("full_name").notNull().default(""),
  phoneNumber: text("phone_number").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
}, (table) => [check("profile_singleton_id_check", sql`${table.id} = 1`)]);

export const appSettings = sqliteTable("app_settings", {
  id: integer("id").primaryKey().notNull().default(1),
  quietStart: text("quiet_start"),
  quietEnd: text("quiet_end"),
  notifyTasks: integer("notify_tasks", { mode: "boolean" }).notNull().default(true),
  notifyGoals: integer("notify_goals", { mode: "boolean" }).notNull().default(true),
  notifyMilestones: integer("notify_milestones", { mode: "boolean" }).notNull().default(true),
  notifyEvents: integer("notify_events", { mode: "boolean" }).notNull().default(true),
  taskRemindMins: integer("task_remind_mins").notNull().default(60),
  goalRemindMins: integer("goal_remind_mins").notNull().default(1440),
  milestoneRemindMins: integer("milestone_remind_mins").notNull().default(1440),
  eventRemindMins: integer("event_remind_mins").notNull().default(30),
  habitRemindTime: text("habit_remind_time").notNull().default("08:00"),
}, (table) => [
  check("app_settings_singleton_id_check", sql`${table.id} = 1`),
  check("app_settings_reminder_mins_check", sql`${table.taskRemindMins} >= 0 and ${table.goalRemindMins} >= 0 and ${table.milestoneRemindMins} >= 0 and ${table.eventRemindMins} >= 0`),
]);

export type GoalCategory = typeof goalCategories.$inferSelect;
export type NewGoalCategory = typeof goalCategories.$inferInsert;
export type Goal = typeof goals.$inferSelect;
export type NewGoal = typeof goals.$inferInsert;
export type Milestone = typeof milestones.$inferSelect;
export type NewMilestone = typeof milestones.$inferInsert;
export type TaskCategory = typeof taskCategories.$inferSelect;
export type NewTaskCategory = typeof taskCategories.$inferInsert;
export type TaskRecurrence = typeof taskRecurrences.$inferSelect;
export type NewTaskRecurrence = typeof taskRecurrences.$inferInsert;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type TaskReminder = typeof taskReminders.$inferSelect;
export type NewTaskReminder = typeof taskReminders.$inferInsert;
export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type Habit = typeof habits.$inferSelect;
export type NewHabit = typeof habits.$inferInsert;
export type HabitLog = typeof habitLogs.$inferSelect;
export type ProgressEntry = typeof progressLog.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
export type Profile = typeof profile.$inferSelect;
export type AppSettings = typeof appSettings.$inferSelect;

