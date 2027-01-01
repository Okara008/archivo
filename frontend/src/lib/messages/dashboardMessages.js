import { dateKey, plural, pickMessage, truncateText } from './helpers.js';
import { taskContext } from './taskMessages.js';
import { goalContext } from './goalMessages.js';
import { habitContext } from './habitMessages.js';

function dashboardContext({ name = '', tasks = [], goals = [], habits = [], events = [] }, now) {
  const t = taskContext(tasks, now);
  const g = goalContext(goals, now);
  const h = habitContext(habits, now);
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  // One-off and first-date events only; expand repeating events before passing them in.
  const nextEvent = events
    .filter((e) => e.start_date === dateKey(now) && e.start_time.slice(0, 5) >= time)
    .sort((a, b) => a.start_time.localeCompare(b.start_time))[0];
  const truncatedEvent = nextEvent ? { ...nextEvent, title: truncateText(nextEvent.title) } : null;
  const userName = truncateText(name);
  return {
    now, t, g, h, nextEvent: truncatedEvent,
    hi: userName ? `, ${userName}` : '',
    empty: !tasks.length && !goals.length && !habits.length && !events.length,
    hour: now.getHours(),
  };
}

const rules = [
  ['new_user', (c) => c.empty,
    () => 'Add a task or a goal, or ask the AI for help.'],
  ['overdue_tasks', (c) => c.t.overdue.length > 0 && c.t.overdue,
    (l) => `${plural(l.length, 'overdue task')}. Clear one first.`],
  ['overdue_goal', (c) => c.g.overdue[0],
    (x) => `Your goal "${truncateText(x.title, 30)}" needs a new plan.`],
  ['event_next', (c) => c.nextEvent,
    (e) => `Next up: "${truncateText(e.title, 30)}" at ${e.start_time.slice(0, 5)}.`],
  ['tasks_due_today', (c) => c.t.dueToday.length > 0 && c.t.dueToday,
    (l) => `${plural(l.length, 'task')} due today.`],
  ['goal_due_soon',
    (c) => c.g.active.find((x) => !x.late && x.daysLeft !== null && x.daysLeft <= 3),
    (x) => `"${truncateText(x.title, 30)}" is due soon.`],
  ['perfect_day',
    (c) => c.t.doneToday.length > 0 && !c.t.open.length && !c.h.due.length,
    (_, c) => `Everything is done${c.hi}. Brilliant day.`],
  ['habits_evening', (c) => c.hour >= 18 && c.h.due.length > 0 && c.h.due,
    (l) => `${plural(l.length, 'habit')} left before the day ends.`],
  ['late_night', (c) => c.hour >= 22 || c.hour < 5,
    () => 'It is late. Plan tomorrow, then rest.'],
  ['tasks_cleared', (c) => c.t.doneToday.length > 0 && !c.t.open.length,
    () => 'Task list cleared. Nice work.'],
  ['habits_done', (c) => c.h.doneNow.length > 0 && !c.h.due.length,
    () => 'Habits done for today. Well kept.'],
  ['momentum', (c) => c.t.doneToday.length >= 3 && c.t.doneToday,
    (l) => `${l.length} tasks done today. Great momentum.`],
  ['goal_almost', (c) => c.g.active.find((x) => x.left === 1 && x.done > 0),
    (x) => `One milestone left on "${truncateText(x.title, 30)}".`],
  ['no_goals', (c) => c.g.live.length === 0,
    () => 'Add a goal to give your tasks a direction.'],
  ['no_tasks', (c) => c.t.open.length === 0,
    () => 'No open tasks. Plan your next one.'],
  ['no_habits', (c) => c.h.list.length === 0,
    () => 'Try adding a small habit to stay consistent.'],
  ['morning', (c) => c.hour < 12,
    () => 'What matters most today?'],
  ['afternoon', (c) => c.hour < 18,
    () => 'Keep the pace.'],
  ['evening', () => true,
    () => 'Finish one more thing?'],
];

export const dashboardMessage = (data, now = new Date()) =>
  pickMessage(rules, dashboardContext(data, now));
