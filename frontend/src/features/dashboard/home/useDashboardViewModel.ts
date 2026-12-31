import { useLocalDatabase } from "@/lib/data/useLocalDatabase";
import { useBannerMessage } from "@/lib/messages/useBannerMessage";
import { buildDashboardData } from "../data/dashboardMockData";

export function useDashboardViewModel() {
  const { database, isLoading } = useLocalDatabase();
  const data = buildDashboardData(database);
  const isEmpty = database.goals.length === 0 && database.habits.length === 0 && database.tasks.length === 0 && database.events.length === 0;
  const rawBannerMessage = useBannerMessage("dashboard");
  const rawName = database.user.full_name.trim();
  const nameCharacters = Array.from(rawName);
  const displayName = nameCharacters.length > 24
    ? `${nameCharacters.slice(0, 23).join("").trimEnd()}…`
    : nameCharacters.join("");
  const hasDisplayName = Boolean(displayName) && !["new user", "new_user"].includes(displayName.toLowerCase());
  return {
    data,
    isEmpty,
    isLoading,
    bannerMessage: rawBannerMessage ? `${hasDisplayName ? `Hi, ${displayName}.` : "Welcome."} ${rawBannerMessage}` : null,
    weeklyProgress: data.weeklyTasksTotal ? Math.round((data.weeklyTasksCompleted / data.weeklyTasksTotal) * 100) : 0,
  };
}
