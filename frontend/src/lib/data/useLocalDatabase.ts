import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
	seedDatabase,
	getLocalDatabase,
	updateLocalDatabase,
} from "./localDatabase";
import { BANNER_DATA_QUERY_KEY, DATABASE_QUERY_KEY } from "./queryClient";
import type { LocalDatabase } from "./types";

export function useLocalDatabase() {
	const client = useQueryClient();
	const query = useQuery({
		queryKey: DATABASE_QUERY_KEY,
		queryFn: getLocalDatabase,
	});
	const mutation = useMutation({
		mutationFn: (update: (current: LocalDatabase) => LocalDatabase) =>
			updateLocalDatabase(update),
		onSuccess: (database) => {
			client.setQueryData(DATABASE_QUERY_KEY, database);
			void client.invalidateQueries({ queryKey: DATABASE_QUERY_KEY });
			void client.invalidateQueries({ queryKey: BANNER_DATA_QUERY_KEY });
		},
	});

	async function commit(update: (current: LocalDatabase) => LocalDatabase) {
		const current = client.getQueryData<LocalDatabase>(DATABASE_QUERY_KEY);
		if (current) client.setQueryData(DATABASE_QUERY_KEY, update(current));
		return mutation.mutateAsync(update);
	}

	return {
		database: query.data ?? seedDatabase,
		isLoading: query.isLoading,
		commit,
	};
}
