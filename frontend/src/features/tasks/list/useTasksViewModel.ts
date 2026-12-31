import { useMemo } from "react";
import { useTaskStore } from "../store/TaskStoreProvider";
import { rootTasks } from "../taskUtils";
import { useBannerMessage } from "@/lib/messages/useBannerMessage";

export type TaskStatusFilter = "all" | "todo" | "in_progress" | "completed";

export function useTasksViewModel({
  search,
  status,
  priority,
  categoryId,
}: {
  search: string;
  status: TaskStatusFilter;
  priority?: string;
  categoryId?: string;
}) {
  const store = useTaskStore();
  const bannerMessage = useBannerMessage("tasks");
  const tasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rootTasks(store.tasks)
      .filter((task) => task.archived_at === null)
      .filter((task) => status === "all" || task.status === status)
      .filter((task) => !priority || priority === "all" || task.priority === priority)
      .filter((task) => !categoryId || categoryId === "all" || String(task.category_id) === categoryId)
      .filter((task) => !query || `${task.title} ${task.description ?? ""}`.toLowerCase().includes(query))
      .sort((a, b) => (a.deadline_at ?? "9999").localeCompare(b.deadline_at ?? "9999"));
  }, [categoryId, priority, search, status, store.tasks]);

  return { tasks, categories: store.categories, setTaskStatus: store.setTaskStatus, bannerMessage };
}
