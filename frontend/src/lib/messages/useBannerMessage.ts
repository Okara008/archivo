import { useQuery } from "@tanstack/react-query";
import { BANNER_DATA_QUERY_KEY } from "@/lib/data/queryClient";
import { fetchBannerData } from "./fetchBannerData.js";
import { dashboardMessage } from "./dashboardMessages.js";
import { goalMessage } from "./goalMessages.js";
import { taskMessage } from "./taskMessages.js";
import { habitMessage } from "./habitMessages.js";

export type BannerKind = "dashboard" | "goals" | "tasks" | "habits";

export function useBannerMessage(kind: BannerKind) {
  const query = useQuery({ queryKey: BANNER_DATA_QUERY_KEY, queryFn: fetchBannerData });
  if (query.isLoading || query.isError || !query.data) return null;
  const message = kind === "dashboard"
    ? dashboardMessage(query.data)
    : kind === "goals"
      ? goalMessage(query.data.goals)
      : kind === "tasks"
        ? taskMessage(query.data.tasks)
        : habitMessage(query.data.habits);
  return message?.text ?? null;
}
