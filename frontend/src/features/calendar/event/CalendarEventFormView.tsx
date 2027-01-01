import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import {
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
import CalendarPageHeader from "../components/CalendarPageHeader";
import CalendarDateTimeFields from "../components/CalendarDateTimeFields";
import { CALENDAR_TODAY } from "../home/useCalendarViewModel";
import {
	useCalendarStore,
	type CalendarEvent,
} from "../store/CalendarStoreProvider";

const blue = "#1F5FBF";
type RepeatKey = "once" | "daily" | "weekly" | "monthly" | "custom";
const repeatOptions: { key: RepeatKey; label: string }[] = [
	{ key: "once", label: "Once" },
	{ key: "daily", label: "Daily" },
	{ key: "weekly", label: "Weekly" },
	{ key: "monthly", label: "Monthly" },
	{ key: "custom", label: "Custom" },
];
function repeatFor(event: CalendarEvent | undefined): RepeatKey {
	if (!event?.repeat_unit) return "once";
	return event.interval_count > 1
		? "custom"
		: event.repeat_unit === "day"
			? "daily"
			: event.repeat_unit === "week"
				? "weekly"
				: "monthly";
}

export default function CalendarEventFormView() {
	const params = useLocalSearchParams<{ eventId?: string }>();
	const eventId = params.eventId;
	const { events, addEvent, updateEvent, stopRepeating, deleteEvent } =
		useCalendarStore();
	const event = events.find((item) => item.id === eventId);
	const [title, setTitle] = useState(event?.title ?? "");
	const [description, setDescription] = useState(event?.description ?? "");
	const [date, setDate] = useState(event?.start_date ?? CALENDAR_TODAY);
	const [time, setTime] = useState(event?.start_time ?? "16:00:00");
	const [repeat, setRepeat] = useState<RepeatKey>(repeatFor(event));
	const [interval, setInterval] = useState(
		String(event?.interval_count ?? 2),
	);
	const [unit, setUnit] = useState<"day" | "week" | "month">(
		event?.repeat_unit ?? "week",
	);
	const save = () => {
		if (!title.trim()) return;
		const repeatUnit =
			repeat === "once"
				? null
				: repeat === "daily"
					? "day"
					: repeat === "weekly"
						? "week"
						: repeat === "monthly"
							? "month"
							: unit;
		const draft = {
			title: title.trim(),
			description: description.trim() || null,
			start_date: date,
			start_time: time,
			repeat_unit: repeatUnit,
			interval_count:
				repeat === "custom" ? Math.max(1, Number(interval) || 1) : 1,
			days_of_week: null,
		};
		if (event) updateEvent(event.id, draft);
		else addEvent(draft);
		router.back();
	};
	const handleDelete = () => {
		if (!event) return;
		deleteEvent(event.id);
		router.back();
	};
	const handleStop = () => {
		if (!event) return;
		stopRepeating(event.id);
		router.back();
	};

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<View style={styles.page}>
					<View style={styles.header}>
						<CalendarPageHeader title="Calendar event" />
					</View>
					<ScrollView
						style={styles.scroll}
						contentContainerStyle={styles.content}
						keyboardShouldPersistTaps="handled"
						showsVerticalScrollIndicator={false}
					>
						<Text style={styles.label}>Title</Text>
						<TextInput
							value={title}
							onChangeText={setTitle}
							placeholder="Event title"
							placeholderTextColor="#858585"
							style={styles.input}
							maxLength={50}
						/>
						<Text style={[styles.label, styles.gap]}>
							Description
						</Text>
						<TextInput
							value={description}
							onChangeText={setDescription}
							placeholder="Add details"
							placeholderTextColor="#858585"
							multiline
							textAlignVertical="top"
							style={[styles.input, styles.description]}
							maxLength={75}
						/>
						<View style={styles.gap}>
							<CalendarDateTimeFields
								date={date}
								time={time}
								onDateChange={setDate}
								onTimeChange={setTime}
							/>
						</View>
						<Text style={[styles.label, styles.gap]}>Repeat</Text>
						<View style={styles.repeatTray}>
							{repeatOptions.map((option) => (
								<Pressable
									key={option.key}
									onPress={() => setRepeat(option.key)}
									style={[
										styles.repeatOption,
										repeat === option.key &&
											styles.repeatSelected,
									]}
								>
									<Text
										style={[
											styles.repeatText,
											repeat === option.key &&
												styles.repeatTextSelected,
										]}
									>
										{option.label}
									</Text>
								</Pressable>
							))}
						</View>
						{repeat === "custom" && (
							<View style={[styles.customRow, styles.gap]}>
								<View style={styles.customField}>
									<Text style={styles.label}>
										Custom: every
									</Text>
									<TextInput
										value={interval}
										onChangeText={setInterval}
										keyboardType="numeric"
										style={styles.input}
									/>
								</View>
								<View style={styles.customField}>
									<Text style={styles.label}>Unit</Text>
									<Pressable
										onPress={() =>
											setUnit((current) =>
												current === "day"
													? "week"
													: current === "week"
														? "month"
														: "day",
											)
										}
										style={styles.input}
									>
										<Text style={styles.inputValue}>
											{unit === "day"
												? "days"
												: `${unit}s`}
										</Text>
									</Pressable>
								</View>
							</View>
						)}
						<Text style={styles.hint}>
							Editing or deleting a repeating event applies to all
							of its occurrences. It repeats until you stop it.
						</Text>
					</ScrollView>
					<View style={styles.footer}>
						<Pressable onPress={save} style={styles.primary}>
							<Text style={styles.primaryText}>Save event</Text>
						</Pressable>
						{event && (
							<View style={styles.secondaryRow}>
								{event.repeat_unit && (
									<Pressable
										onPress={handleStop}
										style={styles.secondary}
									>
										<Text style={styles.secondaryText}>
											Stop repeating
										</Text>
									</Pressable>
								)}
								<Pressable
									onPress={handleDelete}
									style={styles.secondary}
								>
									<Text style={styles.deleteText}>
										Delete event
									</Text>
								</Pressable>
							</View>
						)}
					</View>
				</View>
			</SafeAreaView>
		</MainBackground>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	page: { flex: 1 },
	header: { paddingHorizontal: 20, paddingTop: 7 },
	scroll: { flex: 1 },
	content: { paddingHorizontal: 20, paddingBottom: 22 },
	label: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		marginBottom: 7,
	},
	input: {
		minHeight: 48,
		paddingHorizontal: 15,
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D2CBE3",
		borderRadius: 22,
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	description: { height: 74, paddingTop: 13 },
	gap: { marginTop: 17 },
	repeatTray: {
		minHeight: 54,
		flexDirection: "row",
		alignItems: "center",
		padding: 4,
		backgroundColor: "#FFFFFF",
		borderRadius: 20,
	},
	repeatOption: {
		flex: 1,
		height: 46,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 12,
	},
	repeatSelected: { backgroundColor: blue },
	repeatText: {
		color: "#17132A",
		fontFamily: "Nunito_600SemiBold",
		fontSize: 12,
	},
	repeatTextSelected: { color: "#FFFFFF" },
	customRow: { flexDirection: "row", gap: 9 },
	customField: { flex: 1 },
	inputValue: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	hint: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		lineHeight: 19,
		marginTop: 16,
	},
	footer: { paddingHorizontal: 20, paddingTop: 7, paddingBottom: 5, gap: 7 },
	primary: {
		height: 56,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 30,
		borderBottomWidth: 4,
		borderBottomColor: "#32146B",
		backgroundColor: blue,
	},
	primaryText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 17,
	},
	secondaryRow: { flexDirection: "row", gap: 8 },
	secondary: {
		minHeight: 46,
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D2CBE3",
		borderRadius: 24,
	},
	secondaryText: {
		color: blue,
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	deleteText: {
		color: "#B3133C",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
});
