// Returns every row (RLS limits it to the signed-in user), so that
// "new user" is different from "everything completed or archived".
export async function fetchBannerData(supabase) {
  const results = await Promise.all([
    supabase.from('tasks').select('title, status, priority, deadline_at, completed_at, archived_at'),
    supabase.from('goals').select('title, deadline_at, completed_at, archived_at, milestones(completed_at)'),
    supabase.from('habits').select('name, frequency, days_of_week, created_at, habit_logs(scheduled_date, status)'),
    supabase.from('events').select('title, start_date, start_time'),
  ]);
  const failed = results.find((r) => r.error);
  if (failed) throw failed.error;
  const [tasks, goals, habits, events] = results.map((r) => r.data);
  return { tasks, goals, habits, events };
}
