import { useMemo, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import {
	Modal,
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
import HabitPageHeader from "../components/HabitPageHeader";
import {
	useHabitStore,
	type HabitFrequency,
} from "../store/HabitStoreProvider";
import { HABIT_DAYS, HABIT_DAY_KEYS } from "../list/useHabitsViewModel";

const orange = "#A74700";
const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toDisplayTime(value: string | null) {
	if (!value) return "8:00 AM";
	const [h = "8", m = "00"] = value.split(":");
	const hour = Number(h);
	return `${hour % 12 || 12}:${m} ${hour >= 12 ? "PM" : "AM"}`;
}
function toStoredTime(hour: number, minute: number, period: "AM" | "PM") {
	return `${String((hour % 12) + (period === "PM" ? 12 : 0)).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;
}

export default function HabitFormView() {
	const params = useLocalSearchParams<{ habitId?: string }>();
	const habitId = params.habitId;
	const { habits, addHabit, updateHabit } = useHabitStore();
	const habit = habits.find((item) => item.id === habitId);
	const [name, setName] = useState(habit?.name ?? "");
	const [frequency, setFrequency] = useState<HabitFrequency>(
		habit?.frequency ?? "daily",
	);
	const [days, setDays] = useState<string[]>(habit?.days_of_week ?? []);
	const [target, setTarget] = useState(
		habit?.target_value ? String(habit.target_value) : "",
	);
	const [unit, setUnit] = useState(habit?.target_unit ?? "");
	const [reminder, setReminder] = useState(
		habit?.reminder_time ?? "08:00:00",
	);
	const [pickerOpen, setPickerOpen] = useState(false);
	const [hour, setHour] = useState(
		Number(toDisplayTime(reminder).split(":")[0]),
	);
	const [minute, setMinute] = useState(
		Number(toDisplayTime(reminder).split(":")[1].slice(0, 2)),
	);
	const [period, setPeriod] = useState<"AM" | "PM">(
		toDisplayTime(reminder).endsWith("PM") ? "PM" : "AM",
	);
	const title = useMemo(() => (habit ? "Edit habit" : "New habit"), [habit]);

	const toggleDay = (key: string) =>
		setDays((current) =>
			current.includes(key)
				? current.filter((day) => day !== key)
				: [...current, key],
		);
	const save = () => {
		if (!name.trim()) return;
		const draft = {
			name: name.trim(),
			frequency,
			days_of_week: frequency === "specific_days" ? days : null,
			target_value: target.trim() ? Number(target) || null : null,
			target_unit: unit.trim() || null,
			reminder_time: reminder,
		};
		if (habit) updateHabit(habit.id, draft);
		else addHabit(draft);
		router.back();
	};

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<View style={styles.page}>
					<View style={styles.header}>
						<HabitPageHeader title={title} />
					</View>
					<ScrollView
						style={styles.scroll}
						contentContainerStyle={styles.content}
						keyboardShouldPersistTaps="handled"
						showsVerticalScrollIndicator={false}
					>
						<Text style={styles.label}>Name</Text>
						<TextInput
							value={name}
							onChangeText={setName}
							placeholder="e.g. Read a book"
							placeholderTextColor="#858585"
							multiline
							scrollEnabled
							textAlignVertical="top"
							style={[styles.input, styles.nameInput]}
							maxLength={50}
						/>
						<Text style={[styles.label, styles.sectionGap]}>
							Frequency
						</Text>
						<View style={styles.segment}>
							{(
								["daily", "weekly", "specific_days"] as const
							).map((item) => (
								<Pressable
									key={item}
									onPress={() => setFrequency(item)}
									style={[
										styles.segmentOption,
										frequency === item && styles.selected,
									]}
								>
									<Text
										style={[
											styles.segmentText,
											frequency === item &&
												styles.selectedText,
										]}
									>
										{item === "specific_days"
											? "Specific days"
											: item[0].toUpperCase() +
												item.slice(1)}
									</Text>
								</Pressable>
							))}
						</View>
						{frequency === "specific_days" && (
							<View style={styles.dayRow}>
								{HABIT_DAYS.map((label, index) => (
									<Pressable
										key={label}
										onPress={() =>
											toggleDay(HABIT_DAY_KEYS[index])
										}
										style={[
											styles.dayChip,
											days.includes(
												HABIT_DAY_KEYS[index],
											) && styles.selected,
										]}
									>
										<Text
											style={[
												styles.dayText,
												days.includes(
													HABIT_DAY_KEYS[index],
												) && styles.selectedText,
											]}
										>
											{label}
										</Text>
									</Pressable>
								))}
							</View>
						)}
						<View style={[styles.twoCols, styles.sectionGap]}>
							<View style={styles.column}>
								<Text style={styles.label}>
									Target (optional)
								</Text>
								<TextInput
									value={target}
									onChangeText={setTarget}
									keyboardType="numeric"
									placeholder="10"
									placeholderTextColor="#858585"
									style={styles.input}
								/>
							</View>
							<View style={styles.column}>
								<Text style={styles.label}>Unit</Text>
								<TextInput
									value={unit}
									onChangeText={setUnit}
									placeholder="pages"
									placeholderTextColor="#858585"
									style={styles.input}
									maxLength={15}
								/>
							</View>
						</View>
						<Text style={[styles.label, styles.sectionGap]}>
							Reminder time
						</Text>
						<Pressable
							accessibilityRole="button"
							onPress={() => setPickerOpen(true)}
							style={styles.input}
						>
							<Text style={styles.inputValue}>
								{toDisplayTime(reminder)}
							</Text>
						</Pressable>
					</ScrollView>
					<View style={styles.footer}>
						<Pressable onPress={save} style={styles.primary}>
							<Text style={styles.primaryText}>
								{habit ? "Save changes" : "Save habit"}
							</Text>
						</Pressable>
					</View>
				</View>
			</SafeAreaView>
			<Modal
				visible={pickerOpen}
				transparent
				animationType="fade"
				onRequestClose={() => setPickerOpen(false)}
			>
				<View style={styles.modalBackdrop}>
					<View style={styles.modalCard}>
						<Text style={styles.modalTitle}>Reminder time</Text>
						<View style={styles.pickerRow}>
							<View style={styles.pickerCol}>
								<Pressable
									onPress={() => setHour((v) => (v % 12) + 1)}
								>
									<Text style={styles.pickerArrow}>▲</Text>
								</Pressable>
								<Text style={styles.pickerValue}>{hour}</Text>
								<Pressable
									onPress={() =>
										setHour((v) => ((v + 10) % 12) + 1)
									}
								>
									<Text style={styles.pickerArrow}>▼</Text>
								</Pressable>
							</View>
							<Text style={styles.pickerColon}>:</Text>
							<View style={styles.pickerCol}>
								<Pressable
									onPress={() =>
										setMinute((v) => (v + 5) % 60)
									}
								>
									<Text style={styles.pickerArrow}>▲</Text>
								</Pressable>
								<Text style={styles.pickerValue}>
									{String(minute).padStart(2, "0")}
								</Text>
								<Pressable
									onPress={() =>
										setMinute((v) => (v + 55) % 60)
									}
								>
									<Text style={styles.pickerArrow}>▼</Text>
								</Pressable>
							</View>
							<Pressable
								style={styles.periodButton}
								onPress={() =>
									setPeriod((v) => (v === "AM" ? "PM" : "AM"))
								}
							>
								<Text style={styles.pickerValue}>{period}</Text>
							</Pressable>
						</View>
						<Pressable
							style={styles.modalDone}
							onPress={() => {
								setReminder(toStoredTime(hour, minute, period));
								setPickerOpen(false);
							}}
						>
							<Text style={styles.modalDoneText}>Done</Text>
						</Pressable>
					</View>
				</View>
			</Modal>
		</MainBackground>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	page: { flex: 1 },
	header: { paddingHorizontal: 20, paddingTop: 7 },
	scroll: { flex: 1 },
	content: { paddingHorizontal: 20, paddingBottom: 24 },
	label: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		marginBottom: 7,
	},
	input: {
		minHeight: 48,
		justifyContent: "center",
		paddingHorizontal: 15,
		borderWidth: 1,
		borderColor: "#D2CBE3",
		borderRadius: 22,
		backgroundColor: "#FFFFFF",
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	inputValue: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	sectionGap: { marginTop: 18 },
	segment: {
		minHeight: 54,
		flexDirection: "row",
		alignItems: "center",
		backgroundColor: "#FFFFFF",
		padding: 4,
		borderRadius: 20,
	},
	segmentOption: {
		minHeight: 44,
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 12,
		paddingHorizontal: 4,
	},
	selected: { backgroundColor: orange },
	segmentText: {
		color: "#17132A",
		fontFamily: "Nunito_600SemiBold",
		fontSize: 13,
	},
	selectedText: { color: "#FFFFFF" },
	dayRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginTop: 15,
		gap: 5,
	},
	dayChip: {
		width: 43,
		height: 43,
		borderRadius: 22,
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D2CBE3",
		alignItems: "center",
		justifyContent: "center",
	},
	dayText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
	},
	twoCols: { flexDirection: "row", gap: 10 },
	column: { flex: 1 },
	footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 5 },
	primary: {
		height: 56,
		borderRadius: 30,
		backgroundColor: orange,
		borderBottomWidth: 4,
		borderBottomColor: "#32146B",
		alignItems: "center",
		justifyContent: "center",
	},
	primaryText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 17,
	},
	modalBackdrop: {
		flex: 1,
		backgroundColor: "rgba(23,19,42,0.35)",
		justifyContent: "center",
		paddingHorizontal: 30,
	},
	modalCard: { borderRadius: 24, backgroundColor: "#FFFFFF", padding: 22 },
	modalTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 20,
		textAlign: "center",
	},
	pickerRow: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		gap: 12,
		marginVertical: 18,
	},
	pickerCol: { alignItems: "center", gap: 5 },
	pickerArrow: { color: orange, fontSize: 17 },
	pickerValue: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 24,
	},
	pickerColon: { color: "#17132A", fontSize: 24 },
	periodButton: {
		marginLeft: 8,
		paddingHorizontal: 12,
		paddingVertical: 10,
		backgroundColor: "#FFF0E3",
		borderRadius: 12,
	},
	modalDone: {
		minHeight: 46,
		backgroundColor: orange,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 14,
	},
	modalDoneText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_700Bold",
		fontSize: 16,
	},
	nameInput: {
		height: 56,
		minHeight: 56,
		maxHeight: 56,
		lineHeight: 20,
		paddingVertical: 10,
	},
});
