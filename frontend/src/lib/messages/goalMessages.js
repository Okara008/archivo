import { DAY, addDays, startOfDay, isSameDay, plural, pickMessage, truncateText } from './helpers.js';

export function goalContext(goals, now = new Date()) {
  const normalized = goals.map((goal) => ({
    ...goal,
    title: truncateText(goal.title),
    milestones: (goal.milestones ?? []).map((milestone) => ({
      ...milestone,
      title: truncateText(milestone.title),
    })),
  }));
  const live = normalized.filter((g) => !g.archived_at);
  const active = live
    .filter((g) => !g.completed_at)
    .map((g) => {
      const ms = g.milestones ?? [];
      const done = ms.filter((m) => m.completed_at).length;
      const daysLeft = g.deadline_at
        ? Math.round((startOfDay(new Date(g.deadline_at)) - startOfDay(now)) / DAY)
        : null;
      return {
        ...g, total: ms.length, done, left: ms.length - done, daysLeft,
        late: Boolean(g.deadline_at) && new Date(g.deadline_at) < now,
        doneToday: ms.some((m) => isSameDay(m.completed_at, now)),
      };
    })
    .sort((a, b) => (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity));

  const weekAgo = addDays(now, -7);
  return {
    now, all: normalized, live, active,
    overdue: active.filter((g) => g.late),
    recentWin: live.find((g) => g.completed_at && new Date(g.completed_at) >= weekAgo),
  };
}

const find = (test) => (c) => c.active.find(test);
const upcoming = (g) => !g.late && g.daysLeft !== null;

const rules = [
  ['new_user', (c) => c.all.length === 0,
    () => 'Set your first goal and break it into small steps.'],
  ['all_archived', (c) => c.live.length === 0,
    () => 'No goals here right now. Ready for a new one?'],
  ['all_completed', (c) => c.active.length === 0,
    () => 'Every goal is complete. What is next?'],
  ['many_overdue', (c) => c.overdue.length > 1 && c.overdue,
    (list) => `${list.length} goals are past their deadlines. Review them.`],
  ['one_overdue', (c) => c.overdue[0],
    (g) => `"${truncateText(g.title)}" is past its deadline. Set a new date?`],
  ['ready_to_complete', find((g) => g.total > 0 && g.left === 0),
    (g) => `All milestones done. Mark "${g.title}" complete.`],
  ['due_today', find((g) => upcoming(g) && g.daysLeft === 0),
    (g) => `"${g.title}" is due today.`],
  ['due_tomorrow', find((g) => upcoming(g) && g.daysLeft === 1),
    (g) => `"${g.title}" is due tomorrow.`],
  ['due_in_3_days', find((g) => upcoming(g) && g.daysLeft <= 3),
    (g) => `${g.daysLeft} days left for "${g.title}".`],
  ['milestone_today', find((g) => g.doneToday),
    (g) => `Progress today on "${g.title}". Nice work.`],
  ['one_milestone_left', find((g) => g.left === 1 && g.done > 0),
    (g) => `One more milestone to finish "${g.title}".`],
  ['due_this_week', find((g) => upcoming(g) && g.daysLeft <= 7),
    (g) => `"${g.title}" is due in ${g.daysLeft} days.`],
  ['recent_win', (c) => c.recentWin,
    (g) => `You completed "${g.title}" this week. Well done.`],
  ['nearly_there', find((g) => g.total > 0 && g.done / g.total >= 0.75),
    (g) => `"${g.title}" is nearly there.`],
  ['halfway', find((g) => g.total > 0 && g.done / g.total >= 0.5),
    (g) => `You are at least halfway on "${g.title}".`],
  ['no_milestones', find((g) => g.total === 0),
    (g) => `Break "${g.title}" into milestones.`],
  ['not_started', find((g) => g.done === 0),
    (g) => `Take the first step on "${g.title}".`],
  ['default', () => true,
    (_, c) => `${plural(c.active.length, 'active goal')}. Keep moving.`],
];

export const goalMessage = (goals, now) => pickMessage(rules, goalContext(goals, now));
