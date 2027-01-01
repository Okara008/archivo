import { addDays, startOfDay, dateKey, plural, pickMessage, truncateText } from './helpers.js';

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const completedOn = (h, day) =>
  (h.habit_logs ?? []).some(
    (l) => l.status === 'completed' && l.scheduled_date === dateKey(day));

const weekStart = (d) => addDays(d, -((d.getDay() + 6) % 7)); // Monday

const doneThisWeek = (h, day) =>
  [0, 1, 2, 3, 4, 5, 6].some((i) => completedOn(h, addDays(weekStart(day), i)));

// days_of_week may be an array or a "mon,wed" string.
const scheduledOn = (h, day) =>
  h.frequency !== 'specific_days' ||
  String(h.days_of_week ?? '').includes(WEEKDAYS[day.getDay()]);

// Consecutive completions. An unfinished today / this week does not break it.
function streakOf(h, today) {
  const weekly = h.frequency === 'weekly';
  const created = startOfDay(new Date(h.created_at));
  const first = weekly ? weekStart(created) : created;
  let day = weekly ? weekStart(today) : today;
  let streak = 0;
  for (let current = true; day >= first; day = addDays(day, weekly ? -7 : -1), current = false) {
    if (!weekly && !scheduledOn(h, day)) continue;
    const done = weekly ? doneThisWeek(h, day) : completedOn(h, day);
    if (done) streak++;
    else if (!current) break;
  }
  return streak;
}

export function habitContext(habits, now = new Date()) {
  const today = startOfDay(now);
  const yesterday = addDays(today, -1);
  const list = habits.map((habit) => {
    const h = { ...habit, name: truncateText(habit.name) };
    const weekly = h.frequency === 'weekly';
    const done = weekly ? doneThisWeek(h, today) : completedOn(h, today);
    const due = weekly ? !completedOn(h, today) && !done : scheduledOn(h, today) && !done;
    return {
      ...h, done, due,
      doneNow: completedOn(h, today),
      streak: streakOf(h, today),
      missedYesterday: !weekly && startOfDay(new Date(h.created_at)) <= yesterday &&
        scheduledOn(h, yesterday) && !completedOn(h, yesterday),
    };
  });
  return {
    now, list,
    due: list.filter((h) => h.due),
    doneNow: list.filter((h) => h.doneNow),
    best: [...list].sort((a, b) => b.streak - a.streak)[0],
  };
}

const bestAtLeast = (n) => (c) => c.best.streak >= n && c.best;
const streakText = (h) => `"${h.name}" streak: ${h.streak} in a row.`;

const rules = [
  ['new_user', (c) => c.list.length === 0,
    () => 'No habits yet. Start with one small daily habit.'],
  ['perfect_day', (c) => c.due.length === 0 && c.doneNow.length > 1 && c.doneNow,
    (l) => `All ${l.length} habits done today. Perfect.`],
  ['done_for_today', (c) => c.due.length === 0 && c.doneNow[0],
    (h) => `"${h.name}" is done. See you next time.`],
  ['rest_day', (c) => c.due.length === 0,
    () => 'Nothing left to do today. Enjoy the break.'],
  ['streak_at_risk',
    (c) => c.now.getHours() >= 18 && c.due.find((h) => h.streak >= 3),
    (h) => `Keep your ${h.streak} streak: do "${h.name}" tonight.`],
  ['month_milestone', (c) => c.list.find((h) => h.streak === 30),
    (h) => `30 in a row for "${h.name}". Outstanding.`],
  ['week_milestone', (c) => c.list.find((h) => h.streak === 7),
    (h) => `7 in a row for "${h.name}". It is sticking.`],
  ['comeback', (c) => c.due.find((h) => h.missedYesterday),
    (h) => `You missed "${h.name}" yesterday. Today is a fresh start.`],
  ['one_left', (c) => c.due.length === 1 && c.doneNow.length > 0 && c.due[0],
    (h) => `Only "${h.name}" left today.`],
  ['halfway', (c) => c.doneNow.length >= c.due.length && c.doneNow.length > 0,
    (_, c) => `Halfway or better. ${c.due.length} to go.`],
  ['started', (c) => c.doneNow.length > 0 && c.doneNow,
    (l) => `${plural(l.length, 'habit')} done. Keep it up.`],
  ['huge_streak', bestAtLeast(31), streakText],
  ['long_streak', bestAtLeast(14), streakText],
  ['good_streak', bestAtLeast(3), streakText],
  ['evening_none', (c) => c.now.getHours() >= 18 && c.due,
    (l) => `Still time today: ${plural(l.length, 'habit')} left.`],
  ['morning', (c) => c.now.getHours() < 12 && c.due,
    (l) => `Good morning. ${plural(l.length, 'habit')} for today.`],
  ['default', () => true,
    (_, c) => `${plural(c.due.length, 'habit')} waiting for you.`],
];

export const habitMessage = (habits, now) => pickMessage(rules, habitContext(habits, now));
