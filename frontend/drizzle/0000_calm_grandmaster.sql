CREATE TABLE `app_settings` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`quiet_start` text,
	`quiet_end` text,
	`notify_tasks` integer DEFAULT true NOT NULL,
	`notify_goals` integer DEFAULT true NOT NULL,
	`notify_milestones` integer DEFAULT true NOT NULL,
	`notify_events` integer DEFAULT true NOT NULL,
	`task_remind_mins` integer DEFAULT 60 NOT NULL,
	`goal_remind_mins` integer DEFAULT 1440 NOT NULL,
	`milestone_remind_mins` integer DEFAULT 1440 NOT NULL,
	`event_remind_mins` integer DEFAULT 30 NOT NULL,
	`habit_remind_time` text DEFAULT '08:00' NOT NULL,
	CONSTRAINT "app_settings_singleton_id_check" CHECK("app_settings"."id" = 1),
	CONSTRAINT "app_settings_reminder_mins_check" CHECK("app_settings"."task_remind_mins" >= 0 and "app_settings"."goal_remind_mins" >= 0 and "app_settings"."milestone_remind_mins" >= 0 and "app_settings"."event_remind_mins" >= 0)
);
--> statement-breakpoint
CREATE TABLE `events` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text,
	`start_date` text NOT NULL,
	`start_time` text NOT NULL,
	`repeat_unit` text,
	`interval_count` integer DEFAULT 1 NOT NULL,
	`days_of_week` text,
	`stopped_on` text,
	CONSTRAINT "events_repeat_unit_check" CHECK("events"."repeat_unit" is null or "events"."repeat_unit" in ('day', 'week', 'month')),
	CONSTRAINT "events_interval_check" CHECK("events"."interval_count" > 0)
);
--> statement-breakpoint
CREATE INDEX `events_start_date_idx` ON `events` (`start_date`);--> statement-breakpoint
CREATE TABLE `goal_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `goal_categories_name_unique` ON `goal_categories` (`name`);--> statement-breakpoint
CREATE TABLE `goals` (
	`id` text PRIMARY KEY NOT NULL,
	`category_id` text,
	`title` text NOT NULL,
	`description` text,
	`term` text NOT NULL,
	`priority` text DEFAULT 'medium' NOT NULL,
	`deadline_at` text,
	`completed_at` text,
	`archived_at` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `goal_categories`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "goals_term_check" CHECK("goals"."term" in ('short', 'long')),
	CONSTRAINT "goals_priority_check" CHECK("goals"."priority" in ('low', 'medium', 'high'))
);
--> statement-breakpoint
CREATE INDEX `goals_category_id_idx` ON `goals` (`category_id`);--> statement-breakpoint
CREATE INDEX `goals_deadline_at_idx` ON `goals` (`deadline_at`);--> statement-breakpoint
CREATE TABLE `habit_logs` (
	`habit_id` text NOT NULL,
	`scheduled_date` text NOT NULL,
	`status` text NOT NULL,
	`checked_at` text,
	PRIMARY KEY(`habit_id`, `scheduled_date`),
	FOREIGN KEY (`habit_id`) REFERENCES `habits`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "habit_logs_status_check" CHECK("habit_logs"."status" in ('completed', 'missed'))
);
--> statement-breakpoint
CREATE TABLE `habits` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`frequency` text NOT NULL,
	`days_of_week` text,
	`target_value` real,
	`target_unit` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	CONSTRAINT "habits_frequency_check" CHECK("habits"."frequency" in ('daily', 'weekly', 'specific_days')),
	CONSTRAINT "habits_target_value_check" CHECK("habits"."target_value" is null or "habits"."target_value" > 0)
);
--> statement-breakpoint
CREATE TABLE `milestones` (
	`id` text PRIMARY KEY NOT NULL,
	`goal_id` text NOT NULL,
	`title` text NOT NULL,
	`deadline_at` text,
	`completed_at` text,
	FOREIGN KEY (`goal_id`) REFERENCES `goals`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `milestones_goal_id_idx` ON `milestones` (`goal_id`);--> statement-breakpoint
CREATE INDEX `milestones_deadline_at_idx` ON `milestones` (`deadline_at`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`task_id` text,
	`goal_id` text,
	`milestone_id` text,
	`event_id` text,
	`habit_id` text,
	`dedupe_key` text NOT NULL,
	`scheduled_for` text NOT NULL,
	`sent_at` text,
	FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`goal_id`) REFERENCES `goals`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`milestone_id`) REFERENCES `milestones`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`habit_id`) REFERENCES `habits`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "notifications_kind_check" CHECK("notifications"."kind" in ('reminder', 'overdue')),
	CONSTRAINT "notifications_exactly_one_source_check" CHECK((
    ("notifications"."task_id" is not null) + ("notifications"."goal_id" is not null) +
    ("notifications"."milestone_id" is not null) + ("notifications"."event_id" is not null) +
    ("notifications"."habit_id" is not null)
  ) = 1)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `notifications_dedupe_key_unique` ON `notifications` (`dedupe_key`);--> statement-breakpoint
CREATE INDEX `notifications_scheduled_for_idx` ON `notifications` (`scheduled_for`);--> statement-breakpoint
CREATE TABLE `profile` (
	`id` integer PRIMARY KEY DEFAULT 1 NOT NULL,
	`full_name` text DEFAULT '' NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	CONSTRAINT "profile_singleton_id_check" CHECK("profile"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE `progress_log` (
	`kind` text NOT NULL,
	`source_id` text NOT NULL,
	`local_date` text NOT NULL,
	PRIMARY KEY(`kind`, `source_id`),
	CONSTRAINT "progress_log_kind_check" CHECK("progress_log"."kind" in ('task_completed', 'task_overdue', 'milestone_completed', 'goal_completed'))
);
--> statement-breakpoint
CREATE INDEX `progress_log_local_date_idx` ON `progress_log` (`local_date`);--> statement-breakpoint
CREATE TABLE `task_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `task_categories_name_unique` ON `task_categories` (`name`);--> statement-breakpoint
CREATE TABLE `task_recurrences` (
	`id` text PRIMARY KEY NOT NULL,
	`unit` text NOT NULL,
	`interval_count` integer DEFAULT 1 NOT NULL,
	`days_of_week` text,
	`starts_at` text NOT NULL,
	`next_at` text NOT NULL,
	`stopped_at` text,
	CONSTRAINT "task_recurrences_unit_check" CHECK("task_recurrences"."unit" in ('day', 'week', 'month')),
	CONSTRAINT "task_recurrences_interval_check" CHECK("task_recurrences"."interval_count" > 0)
);
--> statement-breakpoint
CREATE INDEX `task_recurrences_next_at_idx` ON `task_recurrences` (`next_at`);--> statement-breakpoint
CREATE TABLE `task_reminders` (
	`id` text PRIMARY KEY NOT NULL,
	`task_id` text NOT NULL,
	`minutes_before` integer NOT NULL,
	FOREIGN KEY (`task_id`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "task_reminders_minutes_check" CHECK("task_reminders"."minutes_before" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `task_reminders_task_minutes_unique` ON `task_reminders` (`task_id`,`minutes_before`);--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`category_id` text,
	`parent_task_id` text,
	`goal_id` text,
	`milestone_id` text,
	`recurrence_id` text,
	`occurrence_at` text,
	`title` text NOT NULL,
	`description` text,
	`priority` text DEFAULT 'medium' NOT NULL,
	`status` text DEFAULT 'todo' NOT NULL,
	`deadline_at` text,
	`completed_at` text,
	`archived_at` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `task_categories`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`parent_task_id`) REFERENCES `tasks`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`goal_id`) REFERENCES `goals`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`milestone_id`) REFERENCES `milestones`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`recurrence_id`) REFERENCES `task_recurrences`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "tasks_priority_check" CHECK("tasks"."priority" in ('low', 'medium', 'high')),
	CONSTRAINT "tasks_status_check" CHECK("tasks"."status" in ('todo', 'in_progress', 'completed')),
	CONSTRAINT "tasks_occurrence_requires_recurrence_check" CHECK("tasks"."occurrence_at" is null or "tasks"."recurrence_id" is not null)
);
--> statement-breakpoint
CREATE INDEX `tasks_category_id_idx` ON `tasks` (`category_id`);--> statement-breakpoint
CREATE INDEX `tasks_parent_task_id_idx` ON `tasks` (`parent_task_id`);--> statement-breakpoint
CREATE INDEX `tasks_goal_id_idx` ON `tasks` (`goal_id`);--> statement-breakpoint
CREATE INDEX `tasks_milestone_id_idx` ON `tasks` (`milestone_id`);--> statement-breakpoint
CREATE INDEX `tasks_status_deadline_idx` ON `tasks` (`status`,`deadline_at`);--> statement-breakpoint
CREATE UNIQUE INDEX `tasks_recurrence_occurrence_unique` ON `tasks` (`recurrence_id`,`occurrence_at`) WHERE "tasks"."recurrence_id" is not null and "tasks"."occurrence_at" is not null;