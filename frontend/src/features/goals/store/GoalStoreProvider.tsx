import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import currentUser from "@/lib/mock/currentUser.json";

export type GoalTerm = "short" | "long";
export type GoalPriority = "low" | "medium" | "high";
export type GoalRecord = {
  id: number;
  user_id: number;
  category_id: number | null;
  title: string;
  description: string | null;
  term: GoalTerm;
  priority: GoalPriority;
  deadline_at: string | null;
  completed_at: string | null;
  archived_at: string | null;
  created_at: string;
};
export type MilestoneRecord = {
  id: number;
  goal_id: number;
  title: string;
  deadline_at: string | null;
  completed_at: string | null;
};
export type GoalCategory = { id: number; user_id: number; name: string };
export type GoalDraft = Pick<GoalRecord, "category_id" | "title" | "description" | "term" | "priority" | "deadline_at">;
export type MilestoneDraft = Pick<MilestoneRecord, "title" | "deadline_at">;

type GoalStoreValue = {
  goals: GoalRecord[];
  milestones: MilestoneRecord[];
  categories: GoalCategory[];
  addGoal: (draft: GoalDraft) => number;
  updateGoal: (id: number, draft: GoalDraft) => void;
  setGoalCompleted: (id: number, completed: boolean) => void;
  archiveGoal: (id: number, archived: boolean) => void;
  deleteGoal: (id: number) => void;
  addMilestone: (goalId: number, draft: MilestoneDraft) => number;
  updateMilestone: (id: number, draft: MilestoneDraft) => void;
  setMilestoneCompleted: (id: number, completed: boolean) => void;
  deleteMilestone: (id: number) => void;
};

const GoalStoreContext = createContext<GoalStoreValue | null>(null);

export function GoalStoreProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState<GoalRecord[]>(() => currentUser.goals as GoalRecord[]);
  const [milestones, setMilestones] = useState<MilestoneRecord[]>(() => currentUser.milestones as MilestoneRecord[]);
  const categories = currentUser.goal_categories as GoalCategory[];
  const nextGoalId = useRef(Math.max(0, ...(currentUser.goals as GoalRecord[]).map((goal) => goal.id)) + 1);
  const nextMilestoneId = useRef(Math.max(0, ...(currentUser.milestones as MilestoneRecord[]).map((milestone) => milestone.id)) + 1);

  const value = useMemo<GoalStoreValue>(() => ({
    goals,
    milestones,
    categories,
    addGoal(draft) {
      const id = nextGoalId.current++;
      setGoals((current) => [...current, {
        id,
        user_id: currentUser.user.id,
        ...draft,
        completed_at: null,
        archived_at: null,
        created_at: new Date().toISOString(),
      }]);
      return id;
    },
    updateGoal(id, draft) {
      setGoals((current) => current.map((goal) => goal.id === id ? { ...goal, ...draft } : goal));
    },
    setGoalCompleted(id, completed) {
      setGoals((current) => current.map((goal) => goal.id === id ? { ...goal, completed_at: completed ? new Date().toISOString() : null } : goal));
    },
    archiveGoal(id, archived) {
      setGoals((current) => current.map((goal) => goal.id === id ? { ...goal, archived_at: archived ? new Date().toISOString() : null } : goal));
    },
    deleteGoal(id) {
      setGoals((current) => current.filter((goal) => goal.id !== id));
      setMilestones((current) => current.filter((milestone) => milestone.goal_id !== id));
    },
    addMilestone(goalId, draft) {
      const id = nextMilestoneId.current++;
      setMilestones((current) => [...current, { id, goal_id: goalId, ...draft, completed_at: null }]);
      return id;
    },
    updateMilestone(id, draft) {
      setMilestones((current) => current.map((milestone) => milestone.id === id ? { ...milestone, ...draft } : milestone));
    },
    setMilestoneCompleted(id, completed) {
      setMilestones((current) => current.map((milestone) => milestone.id === id ? { ...milestone, completed_at: completed ? new Date().toISOString() : null } : milestone));
    },
    deleteMilestone(id) {
      setMilestones((current) => current.filter((milestone) => milestone.id !== id));
    },
  }), [goals, milestones, categories]);

  return <GoalStoreContext.Provider value={value}>{children}</GoalStoreContext.Provider>;
}

export function useGoalStore() {
  const value = useContext(GoalStoreContext);
  if (!value) throw new Error("useGoalStore must be used inside GoalStoreProvider");
  return value;
}
