import { useState } from "react";
import {
	Modal,
	Pressable,
	ScrollView,
	StatusBar,
	StyleSheet,
	Text,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import SettingsPageHeader from "../components/SettingsPageHeader";
import {
	useSettingsStore,
	type SettingsValues,
} from "../store/SettingsStoreProvider";

const purple = "#5B2FC0";
type ReminderKey =
	| "task_remind_mins"
	| "goal_remind_mins"
	| "milestone_remind_mins"
	| "event_remind_mins";
const reminderChoices = [5, 15, 30, 60, 1440];
const timeChoices = [
	"6:00 AM",
	"7:00 AM",
	"8:00 AM",
	"9:00 AM",
	"10:00 PM",
	"11:00 PM",
];
function reminderLabel(minutes: number) {
	return minutes < 60
		? `${minutes} mins before`
		: minutes === 60
			? "1 hour before"
			: minutes === 1440
				? "1 day before"
				: `${minutes / 60} hours before`;
}
function timeLabel(value: string) {
	const [hourString = "08", minute = "00"] = value.split(":");
	const hour = Number(hourString);
	return `${hour % 12 || 12}:${minute} ${hour >= 12 ? "PM" : "AM"}`;
}
function timeValue(label: string) {
	const match = label.match(/^(\d+):(\d+)\s*(AM|PM)$/);
	if (!match) return "08:00:00";
	let hour = Number(match[1]) % 12;
	if (match[3] === "PM") hour += 12;
	return `${String(hour).padStart(2, "0")}:${match[2]}:00`;
}

function CheckBox({ checked }: { checked: boolean }) {
	return (
		<View style={[styles.checkbox, checked && styles.checkboxChecked]}>
			{checked && <Text style={styles.check}>✓</Text>}
		</View>
	);
}
function SettingRow({
	label,
	checked,
	onPress,
}: {
	label: string;
	checked: boolean;
	onPress: () => void;
}) {
	return (
		<Pressable
			accessibilityRole="checkbox"
			accessibilityState={{ checked }}
			onPress={onPress}
			style={styles.checkRow}
		>
			<Text style={styles.rowLabel}>{label}</Text>
			<CheckBox checked={checked} />
		</Pressable>
	);
}
function SectionTitle({ children }: { children: string }) {
	return <Text style={styles.sectionTitle}>{children}</Text>;
}

function ChoiceModal({
	visible,
	title,
	options,
	selected,
	onClose,
	onSelect,
}: {
	visible: boolean;
	title: string;
	options: string[];
	selected: string;
	onClose: () => void;
	onSelect: (value: string) => void;
}) {
	return (
		<Modal
			visible={visible}
			transparent
			animationType="fade"
			onRequestClose={onClose}
		>
			<View style={styles.modalBackdrop}>
				<View style={styles.modalCard}>
					<Text style={styles.modalTitle}>{title}</Text>
					<ScrollView
						style={styles.optionScroll}
						showsVerticalScrollIndicator={false}
					>
						{options.map((option) => (
							<Pressable
								key={option}
								onPress={() => {
									onSelect(option);
									onClose();
								}}
								style={[
									styles.option,
									option === selected &&
										styles.optionSelected,
								]}
							>
								<Text
									style={[
										styles.optionText,
										option === selected &&
											styles.optionTextSelected,
									]}
								>
									{option}
								</Text>
							</Pressable>
						))}
					</ScrollView>
					<Pressable onPress={onClose} style={styles.cancel}>
						<Text style={styles.cancelText}>Cancel</Text>
					</Pressable>
				</View>
			</View>
		</Modal>
	);
}

export default function NotificationSettingsView() {
	const { settings, updateSettings } = useSettingsStore();
	const [choice, setChoice] = useState<{
		title: string;
		selected: string;
		options: string[];
		apply: (value: string) => void;
	} | null>(null);
	const openReminder = (key: ReminderKey, label: string) =>
		setChoice({
			title: `${label} reminder`,
			selected: reminderLabel(settings[key]),
			options: reminderChoices.map(reminderLabel),
			apply: (value) =>
				updateSettings({
					[key]:
						reminderChoices.find(
							(minutes) => reminderLabel(minutes) === value,
						) ?? settings[key],
				} as Partial<SettingsValues>),
		});
	const openTime = (
		key: "habit_remind_time" | "quiet_start" | "quiet_end",
		title: string,
	) =>
		setChoice({
			title,
			selected: timeLabel(settings[key] ?? "08:00:00"),
			options: timeChoices,
			apply: (value) => updateSettings({ [key]: timeValue(value) }),
		});
	const toggle = (
		key:
			| "notify_tasks"
			| "notify_goals"
			| "notify_milestones"
			| "notify_events"
			| "pause_all",
	) => updateSettings({ [key]: !settings[key] });
	const notifications: {
		label: string;
		key:
			| "notify_tasks"
			| "notify_goals"
			| "notify_milestones"
			| "notify_events";
	}[] = [
		{ label: "Tasks", key: "notify_tasks" },
		{ label: "Goals", key: "notify_goals" },
		{ label: "Milestones", key: "notify_milestones" },
		{ label: "Calendar events", key: "notify_events" },
	];
	const reminderRows: { label: string; key: ReminderKey }[] = [
		{ label: "Tasks", key: "task_remind_mins" },
		{ label: "Goals", key: "goal_remind_mins" },
		{ label: "Milestones", key: "milestone_remind_mins" },
		{ label: "Events", key: "event_remind_mins" },
	];
	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<View style={styles.page}>
					<View style={styles.header}>
						<SettingsPageHeader title="Notifications" />
					</View>
					<ScrollView
						style={styles.scroll}
						contentContainerStyle={styles.content}
						showsVerticalScrollIndicator={false}
					>
						<Text style={styles.helper}>
							Push notifications only.
						</Text>
						<SectionTitle>Notify me about</SectionTitle>
						<View style={styles.card}>
							{notifications.map((item, index) => (
								<View
									key={item.key}
									style={
										index === notifications.length - 1 &&
										styles.lastRow
									}
								>
									<SettingRow
										label={item.label}
										checked={settings[item.key]}
										onPress={() => toggle(item.key)}
									/>
								</View>
							))}
						</View>
						<SectionTitle>Default reminder times</SectionTitle>
						<View style={styles.card}>
							{reminderRows.map((item, index) => (
								<View
									key={item.key}
									style={[
										styles.reminderRow,
										index === reminderRows.length - 1 &&
											styles.rowNoBorder,
									]}
								>
									<Text style={styles.rowLabel}>
										{item.label}
									</Text>
									<Pressable
										onPress={() =>
											openReminder(item.key, item.label)
										}
										style={styles.pill}
									>
										<Text style={styles.pillText}>
											{reminderLabel(settings[item.key])}
										</Text>
									</Pressable>
								</View>
							))}
							<View
								style={[styles.reminderRow, styles.rowNoBorder]}
							>
								<Text style={styles.rowLabel}>Habits</Text>
								<Pressable
									onPress={() =>
										openTime(
											"habit_remind_time",
											"Habit reminder time",
										)
									}
									style={styles.pill}
								>
									<Text style={styles.pillText}>
										{timeLabel(settings.habit_remind_time)}
									</Text>
								</Pressable>
							</View>
						</View>
						<SectionTitle>Quiet hours</SectionTitle>
						<View style={styles.card}>
							<SettingRow
								label="Pause all notifications"
								checked={settings.pause_all}
								onPress={() => toggle("pause_all")}
							/>
						</View>
						<View style={styles.timeRow}>
							<View style={styles.timeField}>
								<Text style={styles.label}>From</Text>
								<Pressable
									onPress={() =>
										openTime(
											"quiet_start",
											"Quiet hours start",
										)
									}
									style={styles.input}
								>
									<Text style={styles.inputText}>
										{timeLabel(
											settings.quiet_start ?? "22:00:00",
										)}
									</Text>
								</Pressable>
							</View>
							<View style={styles.timeField}>
								<Text style={styles.label}>To</Text>
								<Pressable
									onPress={() =>
										openTime("quiet_end", "Quiet hours end")
									}
									style={styles.input}
								>
									<Text style={styles.inputText}>
										{timeLabel(
											settings.quiet_end ?? "07:00:00",
										)}
									</Text>
								</Pressable>
							</View>
						</View>
						<SectionTitle>Default snooze</SectionTitle>
						<View style={styles.snoozeTray}>
							{[5, 15, 30, 60].map((mins) => (
								<Pressable
									key={mins}
									onPress={() =>
										updateSettings({
											default_snooze_mins: mins,
										})
									}
									style={[
										styles.snoozeOption,
										settings.default_snooze_mins === mins &&
											styles.snoozeSelected,
									]}
								>
									<Text
										style={[
											styles.snoozeText,
											settings.default_snooze_mins ===
												mins &&
												styles.snoozeTextSelected,
										]}
									>
										{mins === 60 ? "1 hour" : `${mins} min`}
									</Text>
								</Pressable>
							))}
						</View>
					</ScrollView>
				</View>
				{choice && (
					<ChoiceModal
						visible
						title={choice.title}
						options={choice.options}
						selected={choice.selected}
						onClose={() => setChoice(null)}
						onSelect={choice.apply}
					/>
				)}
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
	helper: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
		marginBottom: 20,
	},
	sectionTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 15,
		marginBottom: 9,
		marginTop: 16,
	},
	card: {
		overflow: "hidden",
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		borderRadius: 24,
	},
	checkRow: {
		minHeight: 48,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 15,
		borderBottomWidth: 1,
		borderBottomColor: "#E8E3F1",
	},
	rowLabel: {
		flex: 1,
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	checkbox: {
		width: 22,
		height: 22,
		borderWidth: 1.5,
		borderColor: "#BDB6D0",
		borderRadius: 3,
		alignItems: "center",
		justifyContent: "center",
	},
	checkboxChecked: { borderColor: purple, backgroundColor: purple },
	check: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 20,
		lineHeight: 22,
	},
	reminderRow: {
		minHeight: 62,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 12,
		paddingHorizontal: 15,
		paddingVertical: 9,
		borderBottomWidth: 1,
		borderBottomColor: "#E8E3F1",
	},
	rowNoBorder: { borderBottomWidth: 0 },
	pill: {
		width: 150,
		minHeight: 44,
		paddingHorizontal: 16,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 24,
		borderWidth: 1,
		borderColor: "#D2CBE3",
		backgroundColor: "#FFFFFF",
	},
	pillText: { color: purple, fontFamily: "Nunito_400Regular", fontSize: 13 },
	timeRow: { flexDirection: "row", gap: 9, marginTop: 14 },
	timeField: { flex: 1 },
	label: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		marginBottom: 7,
	},
	input: {
		height: 48,
		justifyContent: "center",
		paddingHorizontal: 14,
		backgroundColor: "#FFFFFF",
		borderRadius: 22,
		borderWidth: 1,
		borderColor: "#D2CBE3",
	},
	inputText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	snoozeTray: {
		minHeight: 52,
		flexDirection: "row",
		alignItems: "center",
		padding: 4,
		backgroundColor: "#FFFFFF",
		borderRadius: 20,
	},
	snoozeOption: {
		flex: 1,
		height: 44,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 12,
	},
	snoozeSelected: { backgroundColor: purple },
	snoozeText: {
		color: "#17132A",
		fontFamily: "Nunito_600SemiBold",
		fontSize: 13,
	},
	snoozeTextSelected: { color: "#FFFFFF" },
	lastRow: { borderBottomWidth: 0 },
	modalBackdrop: {
		flex: 1,
		backgroundColor: "rgba(23,19,42,0.4)",
		justifyContent: "center",
		paddingHorizontal: 30,
	},
	modalCard: {
		maxHeight: "75%",
		borderRadius: 24,
		backgroundColor: "#FFFFFF",
		padding: 18,
	},
	modalTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 19,
		textAlign: "center",
		marginBottom: 12,
	},
	optionScroll: { flexGrow: 0 },
	option: {
		minHeight: 45,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 12,
	},
	optionSelected: { backgroundColor: "#F0EAFB" },
	optionText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	optionTextSelected: { color: purple, fontFamily: "Nunito_700Bold" },
	cancel: {
		minHeight: 40,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 8,
	},
	cancelText: { color: purple, fontFamily: "Nunito_600SemiBold" },
});
