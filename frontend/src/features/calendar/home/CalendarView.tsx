import { useMemo, useState } from "react";
import { router, type Href } from "expo-router";
import {
	Pressable,
	ScrollView,
	StatusBar,
	StyleSheet,
	Text,
	View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "@/features/dashboard/components/DashboardTabBar";
import {
	parseCalendarDate,
	toCalendarDate,
} from "../components/CalendarDateTimeFields";
import {
	CALENDAR_TODAY,
	formatDateHeading,
	formatShortDate,
	formatTime,
	monthGrid,
	useCalendarViewModel,
	type CalendarItem,
} from "./useCalendarViewModel";

const blue = "#1F5FBF";
const monthNames = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];

function CalendarItemRow({ item }: { item: CalendarItem }) {
	const goMove = () =>
		router.push({
			pathname: "/calendar-reschedule" as Href,
			params: { kind: item.kind, itemId: String(item.id) },
		} as Href);
	const goEdit = () =>
		router.push({
			pathname: "/calendar-event" as Href,
			params: { eventId: String(item.id) },
		} as Href);
	const typeLabel =
		item.kind === "event"
			? "Event"
			: item.kind === "task"
				? "Task deadline"
				: item.kind === "goal"
					? "Goal deadline"
					: "Milestone deadline";
	return (
		<View style={styles.itemRow}>
			<View style={styles.itemCopy}>
				<ScrollView
					nestedScrollEnabled
					showsVerticalScrollIndicator={false}
					style={styles.monthItemTitleScroll}
				>
					<Text style={styles.itemTitle}>{item.title}</Text>
				</ScrollView>
				<Text style={styles.itemMeta}>
					{typeLabel}
					{item.time ? ` · ${formatTime(item.time)}` : ""}
				</Text>
			</View>
			{item.kind === "event" && (
				<Pressable onPress={goEdit} style={styles.itemButton}>
					<Text style={styles.buttonText}>Edit</Text>
				</Pressable>
			)}
			<Pressable onPress={goMove} style={styles.itemButton}>
				<Text style={styles.buttonText}>Move</Text>
			</Pressable>
		</View>
	);
}

export default function CalendarView() {
	const [mode, setMode] = useState<"month" | "week">("month");
	const [month, setMonth] = useState(() => new Date(2026, 11, 1));
	const [selectedDate, setSelectedDate] = useState(CALENDAR_TODAY);
	const [weekStart, setWeekStart] = useState(() => {
		const date = parseCalendarDate(CALENDAR_TODAY);
		date.setDate(date.getDate() - date.getDay());
		return date;
	});
	const dates = monthGrid(month);
	const monthStart = toCalendarDate(dates[0]);
	const monthEnd = toCalendarDate(dates[dates.length - 1]);
	const weekEndDate = new Date(weekStart);
	weekEndDate.setDate(weekStart.getDate() + 6);
	const weekEnd = toCalendarDate(weekEndDate);
	const weekFirst = toCalendarDate(weekStart);
	const items = useCalendarViewModel(
		mode === "month" ? monthStart : weekFirst,
		mode === "month" ? monthEnd : weekEnd,
	);
	const selectedItems = items.filter((item) => item.date === selectedDate);
	const weekDates = useMemo(
		() =>
			Array.from({ length: 7 }, (_, index) => {
				const d = new Date(weekStart);
				d.setDate(weekStart.getDate() + index);
				return toCalendarDate(d);
			}),
		[weekStart],
	);
	const moveMonth = (delta: number) =>
		setMonth((current) => {
			const next = new Date(
				current.getFullYear(),
				current.getMonth() + delta,
				1,
			);
			const selected = new Date(next.getFullYear(), next.getMonth(), 16);
			setSelectedDate(toCalendarDate(selected));
			return next;
		});
	const moveWeek = (delta: number) =>
		setWeekStart((current) => {
			const next = new Date(current);
			next.setDate(current.getDate() + delta * 7);
			return next;
		});
	const weekLabel = `${formatShortDate(weekFirst).replace(/^[A-Za-z]+ /, "")}/${weekStart.getFullYear()} – ${formatShortDate(weekEnd).replace(/^[A-Za-z]+ /, "")}/${weekEndDate.getFullYear()}`;

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top"]}>
				<View style={styles.page}>
					<View style={styles.header}>
						<Text style={styles.title}>Calendar</Text>
						<View style={styles.modeRow}>
							<Pressable
								onPress={() => setMode("month")}
								style={[
									styles.modeButton,
									mode === "month" && styles.modeSelected,
								]}
							>
								<Text
									style={[
										styles.modeText,
										mode === "month" &&
											styles.modeSelectedText,
									]}
								>
									Month
								</Text>
							</Pressable>
							<Pressable
								onPress={() => setMode("week")}
								style={[
									styles.modeButton,
									mode === "week" && styles.modeSelected,
								]}
							>
								<Text
									style={[
										styles.modeText,
										mode === "week" &&
											styles.modeSelectedText,
									]}
								>
									Week
								</Text>
							</Pressable>
							<Pressable
								onPress={() =>
									router.push("/calendar-event" as Href)
								}
								style={styles.modeButton}
							>
								<Text style={styles.modeText}>+ Event</Text>
							</Pressable>
						</View>
					</View>
					<ScrollView
						style={styles.scroll}
						contentContainerStyle={styles.content}
						showsVerticalScrollIndicator={false}
					>
						{mode === "month" ? (
							<>
								<View style={styles.monthCard}>
									<View style={styles.monthHeader}>
										<Pressable
											accessibilityLabel="Previous month"
											onPress={() => moveMonth(-1)}
											style={styles.arrowButton}
										>
											<Text style={styles.arrow}>‹</Text>
										</Pressable>
										<Text style={styles.monthTitle}>
											{monthNames[month.getMonth()]}{" "}
											{month.getFullYear()}
										</Text>
										<Pressable
											accessibilityLabel="Next month"
											onPress={() => moveMonth(1)}
											style={styles.arrowButton}
										>
											<Text style={styles.arrow}>›</Text>
										</Pressable>
									</View>
									<View style={styles.monthGrid}>
										{[
											"Sun",
											"Mon",
											"Tue",
											"Wed",
											"Thu",
											"Fri",
											"Sat",
										].map((day) => (
											<Text
												key={day}
												style={styles.weekday}
											>
												{day}
											</Text>
										))}
										{dates.map((date) => {
											const key = toCalendarDate(date);
											const hasItems = items.some(
												(item) => item.date === key,
											);
											const isSelected =
												key === selectedDate;
											const inMonth =
												date.getMonth() ===
												month.getMonth();
											return (
												<Pressable
													key={key}
													onPress={() =>
														setSelectedDate(key)
													}
													style={[
														styles.dateCell,
														isSelected &&
															styles.dateSelected,
													]}
												>
													<Text
														style={[
															styles.dateText,
															!inMonth &&
																styles.otherMonth,
															isSelected &&
																styles.dateSelectedText,
														]}
													>
														{date.getDate()}
													</Text>
													{hasItems && (
														<View
															style={[
																styles.dot,
																isSelected &&
																	styles.selectedDot,
															]}
														/>
													)}
												</Pressable>
											);
										})}
									</View>
								</View>
								<Text style={styles.selectedHeading}>
									{formatDateHeading(selectedDate)}
								</Text>
								<View style={styles.itemsCard}>
									{selectedItems.length ? (
										selectedItems.map((item) => (
											<CalendarItemRow
												key={item.key}
												item={item}
											/>
										))
									) : (
										<View style={styles.nothing}>
											<Text style={styles.nothingText}>
												Nothing scheduled
											</Text>
										</View>
									)}
								</View>
								<Text style={styles.hint}>
									Goal deadlines also appear on their dates.
									Use Move to reschedule an item.
								</Text>
							</>
						) : (
							<>
								<View style={styles.weekHeader}>
									<Pressable
										accessibilityLabel="Previous week"
										onPress={() => moveWeek(-1)}
										style={styles.arrowButton}
									>
										<Text style={styles.arrow}>‹</Text>
									</Pressable>
									<Text style={styles.weekRange}>
										{weekLabel}
									</Text>
									<Pressable
										accessibilityLabel="Next week"
										onPress={() => moveWeek(1)}
										style={styles.arrowButton}
									>
										<Text style={styles.arrow}>›</Text>
									</Pressable>
								</View>
								<View style={styles.weekCard}>
									{weekDates.map((date) => {
										const dayItems = items.filter(
											(item) => item.date === date,
										);
										return (
											<View
												key={date}
												style={styles.weekRow}
											>
												<Text style={styles.weekDay}>
													{formatShortDate(date)}
												</Text>
												<View style={styles.weekItems}>
													{dayItems.length ? (
														dayItems.map((item) => (
															<Pressable
																key={item.key}
																onPress={() =>
																	item.kind ===
																	"event"
																		? router.push(
																				{
																					pathname:
																						"/calendar-event" as Href,
																					params: {
																						eventId:
																							String(
																								item.id,
																							),
																					},
																				} as Href,
																			)
																		: router.push(
																				{
																					pathname:
																						"/calendar-reschedule" as Href,
																					params: {
																						kind: item.kind,
																						itemId: String(
																							item.id,
																						),
																					},
																				} as Href,
																			)
																}
																style={
																	styles.weekEntry
																}
															>
																<ScrollView
																	nestedScrollEnabled
																	showsVerticalScrollIndicator={
																		false
																	}
																	style={
																		styles.weekItemTitleScroll
																	}
																>
																	<Text
																		style={
																			styles.weekItemTitle
																		}
																	>
																		{
																			item.title
																		}
																	</Text>
																</ScrollView>
																<Text
																	style={
																		styles.weekItemMeta
																	}
																>
																	{item.kind ===
																	"event"
																		? "Event"
																		: item.kind ===
																			  "task"
																			? "Task"
																			: item.kind ===
																				  "goal"
																				? "Goal"
																				: "Milestone"}
																	{item.time
																		? ` · ${formatTime(item.time)}`
																		: ""}
																</Text>
															</Pressable>
														))
													) : (
														<Text
															style={
																styles.nothingText
															}
														>
															Nothing scheduled
														</Text>
													)}
												</View>
											</View>
										);
									})}
								</View>
							</>
						)}
					</ScrollView>
					<SafeAreaView edges={["bottom"]} style={styles.tabSafe}>
						<DashboardTabBar active="more" activeColor={blue} />
					</SafeAreaView>
				</View>
			</SafeAreaView>
		</MainBackground>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	page: { flex: 1 },
	scroll: { flex: 1 },
	header: { paddingHorizontal: 20, paddingTop: 9, paddingBottom: 14 },
	title: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 27,
		lineHeight: 36,
		marginBottom: 16,
	},
	modeRow: { flexDirection: "row", gap: 8 },
	modeButton: {
		height: 46,
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 24,
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D2CBE3",
	},
	modeSelected: { backgroundColor: blue, borderColor: blue },
	modeText: { color: blue, fontFamily: "Nunito_600SemiBold", fontSize: 14 },
	modeSelectedText: { color: "#FFFFFF" },
	content: { paddingHorizontal: 20, paddingBottom: 24 },
	monthCard: {
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		borderRadius: 24,
		paddingHorizontal: 10,
		paddingBottom: 8,
	},
	monthHeader: {
		height: 42,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	arrowButton: {
		width: 36,
		height: 38,
		alignItems: "center",
		justifyContent: "center",
	},
	arrow: { color: "#17132A", fontSize: 32, lineHeight: 34 },
	monthTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 17,
	},
	monthGrid: {
		flexDirection: "row",
		flexWrap: "wrap",
		justifyContent: "space-between",
	},
	weekday: {
		width: "14.28%",
		textAlign: "center",
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		paddingVertical: 5,
	},
	dateCell: {
		width: "14.28%",
		height: 42,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 24,
	},
	dateSelected: { backgroundColor: blue },
	dateText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	dateSelectedText: { color: "#FFFFFF", fontFamily: "Nunito_600SemiBold" },
	otherMonth: { color: "#89839A" },
	dot: {
		width: 5,
		height: 5,
		borderRadius: 3,
		backgroundColor: blue,
		position: "absolute",
		bottom: 3,
	},
	selectedDot: { backgroundColor: "#FFFFFF" },
	selectedHeading: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 15,
		marginTop: 18,
		marginBottom: 10,
	},
	itemsCard: {
		overflow: "hidden",
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		borderRadius: 24,
	},
	itemRow: {
		minHeight: 68,
		flexDirection: "row",
		alignItems: "center",
		gap: 7,
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderBottomWidth: 1,
		borderBottomColor: "#E8E3F1",
	},
	itemCopy: { flex: 1 },
	monthItemTitleScroll: { height: 100, maxHeight: 100, marginBottom: 4 },
	itemTitle: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
		lineHeight: 20,
	},
	itemMeta: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		marginTop: 4,
	},
	itemButton: {
		minWidth: 54,
		minHeight: 46,
		paddingHorizontal: 10,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 24,
		borderWidth: 1,
		borderColor: "#D2CBE3",
		backgroundColor: "#FFFFFF",
	},
	buttonText: { color: blue, fontFamily: "Nunito_400Regular", fontSize: 14 },
	nothing: { minHeight: 82, alignItems: "center", justifyContent: "center" },
	nothingText: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	hint: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		lineHeight: 19,
		marginTop: 14,
	},
	weekHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 18,
	},
	weekRange: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 17 },
	weekCard: {
		overflow: "hidden",
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		borderRadius: 24,
	},
	weekRow: {
		minHeight: 68,
		flexDirection: "row",
		alignItems: "flex-start",
		gap: 12,
		paddingHorizontal: 14,
		paddingVertical: 12,
		borderBottomWidth: 1,
		borderBottomColor: "#E8E3F1",
	},
	weekDay: {
		width: 78,
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 13,
	},
	weekItems: { flex: 1, gap: 12 },
	weekEntry: { gap: 2 },
	weekItemTitleScroll: { height: 40, maxHeight: 40 },
	weekItemTitle: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		lineHeight: 20,
	},
	weekItemMeta: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
	},
	tabSafe: { backgroundColor: "#FFFFFF" },
});
