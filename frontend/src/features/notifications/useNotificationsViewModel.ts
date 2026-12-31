import { useState } from "react";
import { useLocalDatabase } from "@/lib/data/useLocalDatabase";
import type { TaskRecord } from "@/features/tasks/store/TaskStoreProvider";
import { formatTaskDateTime, isOverdue } from "@/features/tasks/taskUtils";
import { getClientDateContext } from "@/lib/dateContext";

export type NotificationCard = {
  id: string;
  kind: "upcoming" | "overdue";
  title: string;
  detail: string;
  taskId: string;
};

export function useNotificationsViewModel() {
  const [snoozedMinutes, setSnoozedMinutes] = useState<Record<string, number>>({});
  const { database, isLoading, commit } = useLocalDatabase();
  const tasks = database.tasks as TaskRecord[];
  const taskById = new Map(tasks.map((task) => [task.id, task]));
  const today = getClientDateContext().currentDate;

  const upcoming: NotificationCard[] = database.notifications
    .filter((notification) => notification.kind === "reminder" && notification.task_id !== null && notification.sent_at === null)
    .flatMap((notification) => {
      const task = taskById.get(notification.task_id!);
      if (!task || task.status === "completed" || task.archived_at || !task.deadline_at || task.deadline_at.slice(0, 10) < today) return [];
      return [{ id: notification.id, kind: "upcoming" as const, title: `Upcoming: ${task.title}`, detail: `Due ${formatTaskDateTime(task.deadline_at).replace(", ", " at ")}`, taskId: task.id }];
    });

  const overdue: NotificationCard[] = tasks
    .filter((task) => task.parent_task_id === null && !task.archived_at && isOverdue(task))
    .map((task) => ({ id: `overdue-${task.id}`, kind: "overdue", title: `Overdue: ${task.title}`, detail: `Was due ${formatTaskDateTime(task.deadline_at)}. Sent once.`, taskId: task.id }));

  function snoozeReminder(id: string, minutes: number) {
    setSnoozedMinutes((current) => ({ ...current, [id]: minutes }));
    const scheduledFor = new Date(Date.now() + minutes * 60_000).toISOString();
    commit((current) => ({ ...current, notifications: current.notifications.map((notification) => notification.id === id ? { ...notification, scheduled_for: scheduledFor } : notification) }));
  }

  return { notifications: [...upcoming, ...overdue], snoozedMinutes, snoozeReminder, isLoading };
}
