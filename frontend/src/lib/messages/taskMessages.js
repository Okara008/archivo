import { addDays, startOfDay, isSameDay, plural, pickMessage, truncateText } from './helpers.js';

export function taskContext(tasks, now = new Date()) {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);
  const normalized = tasks.map((task) => ({ ...task, title: truncateText(task.title) }));
  const live = normalized.filter((t) => !t.archived_at);
  const open = live.filter((t) => t.status !== 'completed');
  const due = (t) => (t.deadline_at ? new Date(t.deadline_at) : null);
  const done = live.filter((t) => t.status === 'completed');

  return {
    now, all: normalized, live, open,
    overdue: open.filter((t) => due(t) && due(t) < now),
    dueToday: open.filter((t) => due(t) && due(t) >= now && isSameDay(due(t), today)),
    dueTomorrow: open.filter((t) => due(t) && isSameDay(due(t), tomorrow)),
    doneToday: done.filter((t) => isSameDay(t.completed_at, today)),
    inProgress: open.filter((t) => t.status === 'in_progress'),
    high: open.filter((t) => t.priority === 'high'),
    undated: open.filter((t) => !t.deadline_at),
  };
}

const rules = [
  ['new_user', (c) => c.all.length === 0,
    () => 'No tasks yet. Add your first one to get started.'],
  ['all_archived', (c) => c.live.length === 0,
    () => 'Your list is clear. Add a task when you are ready.'],
  ['many_overdue', (c) => c.overdue.length >= 3 && c.overdue,
    (list) => `${list.length} tasks are overdue. Start with just one.`],
  ['some_overdue', (c) => c.overdue.length === 2,
    () => '2 tasks are overdue. You can clear them.'],
  ['one_overdue', (c) => c.overdue[0],
    (t) => `"${truncateText(t.title, 24)}" is overdue. Finish it or reschedule it.`],
  ['due_within_hour',
    (c) => c.dueToday.find((t) => new Date(t.deadline_at) - c.now <= 3600000),
    (t) => `"${truncateText(t.title, 24)}" is due within the hour.`],
  ['high_due_today', (c) => c.dueToday.find((t) => t.priority === 'high'),
    (t) => `High priority today: "${truncateText(t.title, 24)}".`],
  ['several_due_today', (c) => c.dueToday.length > 1 && c.dueToday,
    (list) => `${list.length} tasks are due today.`],
  ['one_due_today', (c) => c.dueToday[0],
    (t) => `"${truncateText(t.title, 24)}" is due today.`],
  ['all_done', (c) => c.open.length === 0,
    () => 'All tasks done. Great work!'],
  ['productive_day', (c) => c.doneToday.length >= 5 && c.doneToday,
    (list) => `${list.length} tasks done today. You are on a roll.`],
  ['one_left', (c) => c.open.length === 1 && c.doneToday.length > 0,
    () => 'Just one task left. Finish strong.'],
  ['progress_today', (c) => c.doneToday.length > 0 && c.doneToday,
    (list) => `${plural(list.length, 'task')} done today. Keep going.`],
  ['in_progress', (c) => c.inProgress[0],
    (t) => `You started "${truncateText(t.title, 24)}". Ready to finish it?`],
  ['due_tomorrow', (c) => c.dueTomorrow.length > 0 && c.dueTomorrow,
    (list) => `${plural(list.length, 'task')} due tomorrow. Get a head start?`],
  ['high_waiting', (c) => c.high[0],
    (t) => `"${truncateText(t.title, 24)}" is high priority. Tackle it next?`],
  ['no_deadlines', (c) => c.undated.length === c.open.length,
    () => 'Add deadlines so your tasks do not drift.'],
  ['busy_list', (c) => c.open.length >= 10 && c.open,
    (list) => `${list.length} open tasks. Pick three to focus on.`],
  ['default', () => true,
    (_, c) => `${plural(c.open.length, 'task')} to go. One at a time.`],
];

export const taskMessage = (tasks, now) => pickMessage(rules, taskContext(tasks, now));
