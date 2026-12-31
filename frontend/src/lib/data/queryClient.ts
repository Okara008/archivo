import AsyncStorage from "@react-native-async-storage/async-storage";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";
import { QueryClient } from "@tanstack/react-query";
import { DATA_SOURCE } from "./source";
import { resetLocalDatabase } from "./localDatabase";

export const QUERY_CACHE_STORAGE_KEY = "archievo.query-cache.v1";
export const DATABASE_QUERY_KEY = ["localDatabase", DATA_SOURCE] as const;
export const BANNER_DATA_QUERY_KEY = ["bannerData", DATA_SOURCE] as const;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 0, retry: 1 },
    mutations: { retry: 0 },
  },
});

export const queryPersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: QUERY_CACHE_STORAGE_KEY,
  throttleTime: 1_000,
});

export async function clearLocalDataCache() {
  queryClient.clear();
  await queryPersister.removeClient();
  await AsyncStorage.multiRemove([
    "archievo.local-database.empty.v1",
    "archievo.local-database.sample.v1",
    QUERY_CACHE_STORAGE_KEY,
  ]);
}

export async function resetLocalDataToSeed() {
  await queryClient.cancelQueries({ queryKey: DATABASE_QUERY_KEY });
  const seed = await resetLocalDatabase();
  await queryPersister.removeClient();
  queryClient.setQueryData(DATABASE_QUERY_KEY, seed);
  await queryClient.invalidateQueries({ queryKey: BANNER_DATA_QUERY_KEY });
  return seed;
}
