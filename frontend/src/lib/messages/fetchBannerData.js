import { getLocalDatabase } from '../data/localDatabase';
import { truncateText } from './helpers.js';

export async function fetchBannerData() {
  const database = await getLocalDatabase();
  return {
    name: truncateText(database.user.full_name.split(' ')[0]),
    tasks: database.tasks,
    goals: database.goals.map((goal) => ({
      ...goal,
      milestones: database.milestones.filter((milestone) => milestone.goal_id === goal.id),
    })),
    habits: database.habits.map((habit) => ({
      ...habit,
      habit_logs: database.habit_logs.filter((log) => log.habit_id === habit.id),
    })),
    events: database.events,
  };
}
