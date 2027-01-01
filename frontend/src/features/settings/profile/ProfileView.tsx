import { useState } from "react";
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
import { resetLocalDataToSeed } from "@/lib/data/queryClient";

export default function ProfileView() {
	const { profile, updateProfile } = useSettingsStore();
	const [name, setName] = useState(profile.full_name);
	const [phoneNumber, setPhoneNumber] = useState(profile.phone_number);
	const [email, setEmail] = useState(profile.email);
	const save = () => {
		if (!name.trim() || !phoneNumber.trim() || !email.trim()) return;
		updateProfile({
			full_name: name.trim(),
			phone_number: phoneNumber.trim(),
			email: email.trim(),
		});
		Alert.alert("Profile saved", "Your profile details have been updated.");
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
						/>
						<Text style={[styles.label, styles.gap]}>Phone number</Text>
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
							onPress={async () => {
								try {
									const resetData = await resetLocalDataToSeed();
									setName(resetData.user.full_name);
									setPhoneNumber(resetData.user.phone_number);
									setEmail(resetData.user.email);
									Alert.alert("Local data reset", "Data has been restored from currentUser.json.");
								} catch {
									Alert.alert("Reset failed", "The local data could not be reset. Please try again.");
								}
							}}
						>
							<Text>Reset local data</Text>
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
});
