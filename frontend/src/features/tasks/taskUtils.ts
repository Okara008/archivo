import { getClientDateContext } from "@/lib/dateContext";
import type { TaskCategory, TaskRecord } from "./store/TaskStoreProvider";

export function taskCategoryName(task: TaskRecord, categories: TaskCategory[]) {
  return categories.find((category) => category.id === task.category_id)?.name ?? "No category";
}

export function formatTaskDateTime(value: string | null) {
  if (!value) return "No deadline";
  const [year, month, day] = value.slice(0, 10).split("-");
  const time = value.match(/T(\d{2}):(\d{2})/);
  if (!time) return `${day}/${month}/${year}`;
  const hour = Number(time[1]);
  return `${day}/${month}/${year}, ${hour % 12 || 12}:${time[2]} ${hour >= 12 ? "PM" : "AM"}`;
}

export function formatTaskDate(value: string | null) {
  return value ? formatTaskDateTime(value).split(",")[0] : "No deadline";
}

export function isOverdue(task: TaskRecord) {
  return task.status !== "completed" &&
    task.deadline_at !== null &&
    task.deadline_at.slice(0, 10) < getClientDateContext().currentDate;
}

export function taskStatusLabel(status: string) {
  if (status === "in_progress") return "In progress";
  if (status === "completed") return "Completed";
  return "Pending";
}

export function rootTasks(tasks: TaskRecord[]) {
  return tasks.filter((task) => task.parent_task_id === null);
}
