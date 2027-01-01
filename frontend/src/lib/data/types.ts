export type UUID = string;

export type UserRecord = {
  id: UUID;
  auth_user_id: UUID;
  full_name: string;
  phone_number: string;
  email: string;
  created_at: string;
};

export type UserSettingsRecord = {
  id: UUID;
  user_id: UUID;
  quiet_start: string | null;
  quiet_end: string | null;
  notify_tasks: boolean;
  notify_goals: boolean;
  notify_milestones: boolean;
  notify_events: boolean;
  task_remind_mins: number;
  goal_remind_mins: number;
  milestone_remind_mins: number;
  event_remind_mins: number;
  habit_remind_time: string;
  pause_all: boolean;
  default_snooze_mins: number;
};

export type GoalCategoryRecord = { id: UUID; user_id: UUID; name: string };
export type TaskCategoryRecord = { id: UUID; user_id: UUID; name: string };
export type GoalRecord = {
  id: UUID; user_id: UUID; category_id: UUID | null; title: string; description: string | null;
  term: "short" | "long"; priority: "low" | "medium" | "high"; deadline_at: string | null;
  completed_at: string | null; archived_at: string | null; created_at: string;
};
export type MilestoneRecord = { id: UUID; goal_id: UUID; title: string; deadline_at: string | null; completed_at: string | null };
export type TaskRecurrenceRecord = {
  id: UUID; user_id: UUID; unit: "day" | "week" | "month"; interval_count: number;
  days_of_week: string[] | null; starts_at: string; next_at: string; stopped_at: string | null;
};
export type TaskRecord = {
  id: UUID; user_id: UUID; category_id: UUID | null; parent_task_id: UUID | null; goal_id: UUID | null;
  milestone_id: UUID | null; recurrence_id: UUID | null; occurrence_at: string | null; title: string;
  description: string | null; priority: "low" | "medium" | "high";
  status: "todo" | "in_progress" | "completed"; deadline_at: string | null; completed_at: string | null;
  archived_at: string | null; created_at: string;
};
export type TaskReminderRecord = { id: UUID; task_id: UUID; minutes_before: number };
export type EventRecord = {
  id: UUID; user_id: UUID; title: string; description: string | null; start_date: string; start_time: string;
  repeat_unit: "day" | "week" | "month" | null; interval_count: number; days_of_week: string[] | null; stopped_on: string | null;
};
export type HabitRecord = {
  id: UUID; user_id: UUID; name: string; frequency: "daily" | "weekly" | "specific_days";
  days_of_week: string[] | null; target_value: number | null; target_unit: string | null;
  reminder_time: string | null; created_at: string;
};
export type HabitLogRecord = { id: UUID; habit_id: UUID; scheduled_date: string; status: "completed" | "missed"; checked_at: string | null };
export type ProgressLogRecord = { id: UUID; user_id: UUID; kind: "task_completed" | "task_overdue" | "milestone_completed" | "goal_completed"; source_id: UUID; local_date: string };
export type NotificationRecord = {
  id: UUID; user_id: UUID; kind: "reminder" | "overdue"; task_id: UUID | null; goal_id: UUID | null;
  milestone_id: UUID | null; event_id: UUID | null; habit_id: UUID | null; dedupe_key: string;
  scheduled_for: string; sent_at: string | null;
};

export type LocalDatabase = {
  user: UserRecord;
  user_settings: UserSettingsRecord;
  goal_categories: GoalCategoryRecord[];
  task_categories: TaskCategoryRecord[];
  goals: GoalRecord[];
  milestones: MilestoneRecord[];
  task_recurrences: TaskRecurrenceRecord[];
  tasks: TaskRecord[];
  task_reminders: TaskReminderRecord[];
  events: EventRecord[];
  habits: HabitRecord[];
  habit_logs: HabitLogRecord[];
  progress_log: ProgressLogRecord[];
  notifications: NotificationRecord[];
};
