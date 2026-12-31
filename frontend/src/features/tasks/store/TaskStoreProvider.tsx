import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import initialUserData from "@/lib/mock/currentUser.json";

export type TaskStatus = "todo" | "in_progress" | "completed";
export type TaskPriority = "low" | "medium" | "high";
export type TaskRecord = {
  id: number;
  user_id: number;
  category_id: number | null;
  parent_task_id: number | null;
  goal_id: number | null;
  milestone_id: number | null;
  recurrence_id: number | null;
  occurrence_at: string | null;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  deadline_at: string | null;
  completed_at: string | null;
  archived_at: string | null;
  created_at: string;
};
export type TaskCategory = { id: number; user_id: number; name: string };

export type TaskDraft = {
  title: string;
  description: string | null;
  category_id: number | null;
  status: TaskStatus;
  priority: TaskPriority;
  deadline_at: string | null;
  parent_task_id?: number | null;
  goal_id?: number | null;
  milestone_id?: number | null;
};

type TaskStoreValue = {
  tasks: TaskRecord[];
  categories: TaskCategory[];
  addTask: (draft: TaskDraft) => number;
  updateTask: (id: number, draft: TaskDraft) => void;
  setTaskStatus: (id: number, status: TaskStatus) => void;
  archiveTask: (id: number) => void;
  restoreTask: (id: number) => void;
  deleteTask: (id: number) => void;
  addCategory: (name: string) => void;
  renameCategory: (id: number, name: string) => void;
  deleteCategory: (id: number) => void;
};

const TaskStoreContext = createContext<TaskStoreValue | null>(null);

export function TaskStoreProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<TaskRecord[]>(() => initialUserData.tasks as TaskRecord[]);
  const [categories, setCategories] = useState<TaskCategory[]>(() => initialUserData.task_categories as TaskCategory[]);
  const nextTaskId = useRef(Math.max(0, ...(initialUserData.tasks as TaskRecord[]).map((task) => task.id)) + 1);

  const value = useMemo<TaskStoreValue>(() => ({
    tasks,
    categories,
    addTask(draft) {
      const id = nextTaskId.current;
      nextTaskId.current += 1;
      const now = new Date().toISOString();
      setTasks((current) => [
        ...current,
        {
          id,
          user_id: initialUserData.user.id,
          category_id: draft.category_id,
          parent_task_id: draft.parent_task_id ?? null,
          goal_id: draft.goal_id ?? null,
          milestone_id: draft.milestone_id ?? null,
          recurrence_id: null,
          occurrence_at: null,
          title: draft.title,
          description: draft.description,
          priority: draft.priority,
          status: draft.status,
          deadline_at: draft.deadline_at,
          completed_at: draft.status === "completed" ? now : null,
          archived_at: null,
          created_at: now,
        },
      ]);
      return id;
    },
    updateTask(id, draft) {
      setTasks((current) => current.map((task) => task.id === id ? {
        ...task,
        title: draft.title,
        description: draft.description,
        category_id: draft.category_id,
        goal_id: draft.goal_id === undefined ? task.goal_id : draft.goal_id,
        milestone_id: draft.milestone_id === undefined ? task.milestone_id : draft.milestone_id,
        parent_task_id: draft.parent_task_id === undefined ? task.parent_task_id : draft.parent_task_id,
        status: draft.status,
        priority: draft.priority,
        deadline_at: draft.deadline_at,
        completed_at: draft.status === "completed" ? (task.completed_at ?? new Date().toISOString()) : null,
      } : task));
    },
    setTaskStatus(id, status) {
      setTasks((current) => current.map((task) => task.id === id ? {
        ...task,
        status,
        completed_at: status === "completed" ? (task.completed_at ?? new Date().toISOString()) : null,
      } : task));
    },
    archiveTask(id) {
      setTasks((current) => current.map((task) => task.id === id ? { ...task, archived_at: new Date().toISOString() } : task));
    },
    restoreTask(id) {
      setTasks((current) => current.map((task) => task.id === id ? { ...task, archived_at: null } : task));
    },
    deleteTask(id) {
      setTasks((current) => current.filter((task) => task.id !== id && task.parent_task_id !== id));
    },
    addCategory(name) {
      const id = Math.max(0, ...categories.map((category) => category.id)) + 1;
      setCategories((current) => [...current, { id, user_id: initialUserData.user.id, name }]);
    },
    renameCategory(id, name) {
      setCategories((current) => current.map((category) => category.id === id ? { ...category, name } : category));
    },
    deleteCategory(id) {
      setCategories((current) => current.filter((category) => category.id !== id));
      setTasks((current) => current.map((task) => task.category_id === id ? { ...task, category_id: null } : task));
    },
  }), [tasks, categories]);

  return <TaskStoreContext.Provider value={value}>{children}</TaskStoreContext.Provider>;
}

export function useTaskStore() {
  const context = useContext(TaskStoreContext);
  if (!context) throw new Error("useTaskStore must be used inside TaskStoreProvider.");
  return context;
}
