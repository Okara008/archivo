import { useState } from "react";
import currentUser from "@/lib/mock/currentUser.json";
import type { TaskRecord } from "@/features/tasks/store/TaskStoreProvider";
import { formatTaskDateTime, isOverdue } from "@/features/tasks/taskUtils";
import { getClientDateContext } from "@/lib/dateContext";

export type NotificationCard = {
  id: number;
  kind: "upcoming" | "overdue";
  title: string;
  detail: string;
  taskId: number;
};

export function useNotificationsViewModel() {
  const [snoozedMinutes, setSnoozedMinutes] = useState<Record<number, number>>({});
  const tasks = currentUser.tasks as TaskRecord[];
  const taskById = new Map(tasks.map((task) => [task.id, task]));
  const today = getClientDateContext().currentDate;

  const upcoming: NotificationCard[] = (currentUser.notifications as { id: number; kind: string; task_id: number | null; sent_at: string | null }[])
    .filter((notification) => notification.kind === "reminder" && notification.task_id !== null && notification.sent_at === null)
    .flatMap((notification) => {
      const task = taskById.get(notification.task_id!);
      if (!task || task.status === "completed" || task.archived_at || !task.deadline_at || task.deadline_at.slice(0, 10) < today) return [];
      return [{
        id: notification.id,
        kind: "upcoming" as const,
        title: `Upcoming: ${task.title}`,
        detail: `Due ${formatTaskDateTime(task.deadline_at).replace(", ", " at ")}`,
        taskId: task.id,
      }];
    });

  const overdue: NotificationCard[] = tasks
    .filter((task) => task.parent_task_id === null && !task.archived_at && isOverdue(task))
    .map((task) => ({
      id: 100000 + task.id,
      kind: "overdue",
      title: `Overdue: ${task.title}`,
      detail: `Was due ${formatTaskDateTime(task.deadline_at)}. Sent once.`,
      taskId: task.id,
    }));

  function snoozeReminder(id: number, minutes: number) {
    setSnoozedMinutes((current) => ({ ...current, [id]: minutes }));
  }

  return {
    notifications: [...upcoming, ...overdue],
    snoozedMinutes,
    snoozeReminder,
  };
}
