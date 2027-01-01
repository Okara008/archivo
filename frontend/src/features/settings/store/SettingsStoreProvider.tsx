import { useLocalDatabase } from "@/lib/data/useLocalDatabase";
import type { UserSettingsRecord } from "@/lib/data/types";

export type Profile = {
	full_name: string;
	phone_number: string;
	email: string;
};
export type SettingsValues = Omit<UserSettingsRecord, "id" | "user_id">;
type SettingsStoreValue = {
	profile: Profile;
	settings: SettingsValues;
	isLoading: boolean;
	updateProfile: (profile: Profile) => Promise<unknown>;
	updateSettings: (draft: Partial<SettingsValues>) => Promise<unknown>;
};

export function useSettingsStore(): SettingsStoreValue {
	const { database, isLoading, commit } = useLocalDatabase();
	const { full_name, phone_number, email } = database.user;
	const { id: _id, user_id: _userId, ...settings } = database.user_settings;
	return {
		profile: { full_name, phone_number, email },
		settings,
		isLoading,
		updateProfile(profile) {
			return commit((current) => ({
				...current,
				user: { ...current.user, ...profile },
			}));
		},
		updateSettings(draft) {
			return commit((current) => ({
				...current,
				user_settings: { ...current.user_settings, ...draft },
			}));
		},
	};
}
