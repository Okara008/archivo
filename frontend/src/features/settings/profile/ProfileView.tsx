import { useEffect, useState } from "react";
import { router, type Href } from "expo-router";
import {
	Alert,
	Pressable,
	ScrollView,
	StatusBar,
	StyleSheet,
	Text,
	TextInput,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import SettingsPageHeader from "../components/SettingsPageHeader";
import { useSettingsStore } from "../store/SettingsStoreProvider";
import { resetAllAppData } from "@/lib/data/queryClient";

export default function ProfileView() {
	const { profile, updateProfile } = useSettingsStore();
	const [name, setName] = useState(profile.full_name);
	const [phoneNumber, setPhoneNumber] = useState(profile.phone_number);
	const [email, setEmail] = useState(profile.email);

	useEffect(() => {
		setName(profile.full_name);
		setPhoneNumber(profile.phone_number);
		setEmail(profile.email);
	}, [profile]);

	const save = async () => {
		if (!name.trim() || !phoneNumber.trim() || !email.trim()) {
			Alert.alert(
				"Required fields",
				"Enter your name, phone number, and email address.",
			);
			return;
		}
		try {
			await updateProfile({
				full_name: name.trim(),
				phone_number: phoneNumber.trim(),
				email: email.trim(),
			});
			Alert.alert(
				"Profile saved",
				"Your profile details have been updated.",
			);
		} catch {
			Alert.alert(
				"Save failed",
				"Your profile could not be saved. Please try again.",
			);
		}
	};

	const confirmReset = () => {
		Alert.alert(
			"Reset app data?",
			"This will permanently clear your profile, settings, tasks, goals, habits, events, notifications, categories, and progress. This can't be undone.",
			[
				{ text: "Cancel", style: "cancel" },
				{
					text: "Reset",
					style: "destructive",
					onPress: async () => {
						try {
							await resetAllAppData();
							router.replace("/dashboard" as Href);
						} catch {
							Alert.alert(
								"Reset failed",
								"The app data could not be reset. Please try again.",
							);
						}
					},
				},
			],
		);
	};

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<View style={styles.page}>
					<View style={styles.header}>
						<SettingsPageHeader title="Profile" />
					</View>
					<ScrollView
						style={styles.scroll}
						contentContainerStyle={styles.content}
						keyboardShouldPersistTaps="handled"
						showsVerticalScrollIndicator={false}
					>
						<Text style={styles.label}>Full name</Text>
						<TextInput
							value={name}
							onChangeText={setName}
							placeholder="Enter your full name"
							placeholderTextColor="#858585"
							autoComplete="name"
							style={styles.input}
							maxLength={15}
						/>
						<Text style={[styles.label, styles.gap]}>
							Phone number
						</Text>
						<TextInput
							value={phoneNumber}
							onChangeText={setPhoneNumber}
							placeholder="Your phone number"
							placeholderTextColor="#858585"
							keyboardType="phone-pad"
							autoComplete="tel"
							textContentType="telephoneNumber"
							style={styles.input}
						/>
						<Text style={[styles.label, styles.gap]}>
							Email address
						</Text>
						<TextInput
							value={email}
							onChangeText={setEmail}
							placeholder="you@example.com"
							placeholderTextColor="#858585"
							keyboardType="email-address"
							autoCapitalize="none"
							autoComplete="email"
							style={styles.input}
						/>
						<Pressable onPress={save} style={styles.saveButton}>
							<Text style={styles.saveText}>Save changes</Text>
						</Pressable>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel="Reset app data"
							onPress={confirmReset}
							style={styles.resetButton}
						>
							<Text style={styles.resetButtonText}>
								Reset app data
							</Text>
						</Pressable>
					</ScrollView>
				</View>
			</SafeAreaView>
		</MainBackground>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	page: { flex: 1 },
	header: { paddingHorizontal: 20, paddingTop: 8 },
	scroll: { flex: 1 },
	content: { paddingHorizontal: 20, paddingBottom: 22 },
	label: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		marginBottom: 7,
	},
	input: {
		height: 49,
		paddingHorizontal: 15,
		backgroundColor: "#FFFFFF",
		borderRadius: 23,
		borderWidth: 1,
		borderColor: "#D2CBE3",
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	gap: { marginTop: 16 },
	saveButton: {
		minHeight: 54,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 15,
		backgroundColor: "#5B2FC0",
		borderRadius: 30,
		borderBottomWidth: 4,
		borderBottomColor: "#32146B",
	},
	saveText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 16,
	},
	resetButton: {
		minHeight: 54,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 12,
		backgroundColor: "#ED3B3A",
		borderRadius: 30,
	},
	resetButtonText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 16,
	},
});
