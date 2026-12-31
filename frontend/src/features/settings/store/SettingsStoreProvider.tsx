import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import currentUser from "@/lib/mock/currentUser.json";

export type Profile = { full_name: string; username: string; email: string };
export type SettingsValues = {
  notify_tasks: boolean; notify_goals: boolean; notify_milestones: boolean; notify_events: boolean;
  task_remind_mins: number; goal_remind_mins: number; milestone_remind_mins: number; event_remind_mins: number; habit_remind_time: string;
  pause_all: boolean; quiet_start: string; quiet_end: string; default_snooze_mins: number;
};
type SettingsStoreValue = { profile: Profile; settings: SettingsValues; updateProfile: (profile: Profile) => void; updateSettings: (draft: Partial<SettingsValues>) => void };
const SettingsContext = createContext<SettingsStoreValue | null>(null);

export function SettingsStoreProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(() => ({ full_name: currentUser.user.full_name, username: currentUser.user.username, email: currentUser.user.email }));
  const [settings, setSettings] = useState<SettingsValues>(() => ({
    notify_tasks: currentUser.user_settings.notify_tasks,
    notify_goals: currentUser.user_settings.notify_goals,
    notify_milestones: currentUser.user_settings.notify_milestones,
    notify_events: currentUser.user_settings.notify_events,
    task_remind_mins: currentUser.user_settings.task_remind_mins,
    goal_remind_mins: currentUser.user_settings.goal_remind_mins,
    milestone_remind_mins: currentUser.user_settings.milestone_remind_mins,
    event_remind_mins: currentUser.user_settings.event_remind_mins,
    habit_remind_time: currentUser.user_settings.habit_remind_time,
    pause_all: true,
    quiet_start: currentUser.user_settings.quiet_start ?? "22:00:00",
    quiet_end: currentUser.user_settings.quiet_end ?? "07:00:00",
    default_snooze_mins: 15,
  }));
  const value = useMemo<SettingsStoreValue>(() => ({ profile, settings, updateProfile: setProfile, updateSettings: (draft) => setSettings((current) => ({ ...current, ...draft })) }), [profile, settings]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettingsStore() {
  const value = useContext(SettingsContext);
  if (!value) throw new Error("useSettingsStore must be used inside SettingsStoreProvider");
  return value;
}
