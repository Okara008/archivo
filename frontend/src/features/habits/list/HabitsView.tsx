import { router, type Href } from "expo-router";
import { Image } from "expo-image";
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
import { useHabitStore } from "../store/HabitStoreProvider";
import {
	HABIT_DAYS,
	HABIT_TODAY,
	habitFrequencyLabel,
	useHabitsViewModel,
} from "./useHabitsViewModel";

const orange = "#A74700";

function HabitCard({
	habit,
	onOpen,
	onCheckIn,
}: {
	habit: ReturnType<typeof useHabitsViewModel>["habits"][number];
	onOpen: () => void;
	onCheckIn: () => void;
}) {
	const target =
		habit.target_value && habit.target_unit
			? `${habit.target_value} ${habit.target_unit}`
			: habitFrequencyLabel(habit);
	return (
		<View style={styles.habitCard}>
			<Pressable accessibilityRole="button" onPress={onOpen}>
				<View style={styles.cardHeading}>
					<ScrollView
						nestedScrollEnabled
						showsVerticalScrollIndicator={false}
						style={styles.habitNameScroll}
					>
						<Text style={styles.habitName}>{habit.name}</Text>
					</ScrollView>
					<Text style={styles.percentage}>{habit.percentage}%</Text>
				</View>
				<Text style={styles.habitMeta}>
					{habitFrequencyLabel(habit)} · {target} · {habit.streak}-day
					streak
				</Text>
			</Pressable>
			<View style={styles.weekLabels}>
				{HABIT_DAYS.map((day) => (
					<Text key={day} style={styles.weekLabel}>
						{day.slice(0, 1)}
					</Text>
				))}
			</View>
			<View style={styles.weekMarkers}>
				{habit.week.map((day, index) => {
					const marker = day.completed ? (
						<View style={styles.doneMarker}>
							<Text style={styles.checkmark}>✓</Text>
						</View>
					) : day.missed ? (
						<View style={styles.missedMarker}>
							<Text style={styles.missedText}>×</Text>
						</View>
					) : day.scheduled ? (
						<View
							style={[
								styles.emptyMarker,
								day.isToday && styles.todayMarker,
							]}
						/>
					) : (
						<Text style={styles.notScheduled}>–</Text>
					);
					return (
						<Pressable
							key={day.date}
							accessibilityRole={
								day.isToday && day.scheduled
									? "button"
									: undefined
							}
							accessibilityLabel={`${habit.name}, ${HABIT_DAYS[index]}${day.completed ? ", completed" : day.isToday ? ", check in" : ""}`}
							onPress={
								day.isToday && day.scheduled
									? onCheckIn
									: undefined
							}
							style={styles.markerSlot}
						>
							{marker}
						</Pressable>
					);
				})}
			</View>
		</View>
	);
}

export default function HabitsView() {
	const { habits, bannerMessage } = useHabitsViewModel();
	const { toggleCheckIn } = useHabitStore();
	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top"]}>
				<View style={styles.page}>
					<View style={styles.header}>
						<Text style={styles.title}>Habits</Text>
						<Pressable
							accessibilityRole="button"
							accessibilityLabel="Add habit"
							onPress={() => router.push("/habits/new")}
							style={styles.addTop}
						>
							<Text style={styles.plus}>+</Text>
						</Pressable>
					</View>
					<ScrollView
						style={styles.scroll}
						contentContainerStyle={styles.content}
						showsVerticalScrollIndicator={false}
					>
						{bannerMessage ? (
							<View style={styles.motivationRow}>
								<Image
									source={require("../../../../assets/logo/mascot.svg")}
									style={styles.mascot}
									contentFit="contain"
									accessibilityLabel="Archievo mascot"
								/>
								<View style={styles.callout}>
									<Text style={styles.calloutText}>
										{bannerMessage}
									</Text>
								</View>
							</View>
						) : null}
						{habits.length ? (
							habits.map((habit) => (
								<HabitCard
									key={habit.id}
									habit={habit}
									onOpen={() =>
										router.push({
											pathname:
												"/habits/[habitId]" as Href,
											params: {
												habitId: String(habit.id),
											},
										} as Href)
									}
									onCheckIn={() =>
										toggleCheckIn(habit.id, HABIT_TODAY)
									}
								/>
							))
						) : (
							<Text style={styles.empty}>
								No habits yet. Add one to get started.
							</Text>
						)}
						<Text style={styles.hint}>
							Tap today’s circle to check in. A day left unchecked
							is recorded as missed when it ends.
						</Text>
					</ScrollView>
					<SafeAreaView edges={["bottom"]} style={styles.tabSafe}>
						<DashboardTabBar active="habits" />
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
	header: {
		minHeight: 54,
		paddingHorizontal: 20,
		paddingTop: 8,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	title: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 27,
		lineHeight: 34,
	},
	addTop: {
		width: 48,
		height: 48,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: orange,
		borderRadius: 17,
	},
	plus: {
		fontFamily: "Nunito_400Regular",
		fontSize: 34,
		lineHeight: 40,
		color: "#FFFFFF",
		marginTop: -4,
	},
	content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
	motivationRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		marginBottom: 16,
	},
	mascot: { width: 64, height: 64 },
	callout: {
		flex: 1,
		minHeight: 44,
		justifyContent: "center",
		backgroundColor: "#FFF3C6",
		borderColor: "#F4C52A",
		borderWidth: 2,
		borderRadius: 28,
		paddingHorizontal: 16,
		paddingVertical: 9,
	},
	calloutText: {
		color: "#48340B",
		fontFamily: "Nunito_600SemiBold",
		fontSize: 15,
		lineHeight: 21,
	},
	habitCard: {
		backgroundColor: "#FFFFFF",
		borderRadius: 23,
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		paddingHorizontal: 16,
		paddingTop: 14,
		paddingBottom: 13,
		marginBottom: 14,
	},
	cardHeading: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 8,
	},
	habitName: {
		minHeight: 22,
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 16,
		lineHeight: 22,
	},
	habitNameScroll: { flex: 1, flexGrow: 0, maxHeight: 44 },
	percentage: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 16,
	},
	habitMeta: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
		marginTop: 7,
	},
	weekLabels: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginTop: 10,
	},
	weekLabel: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		width: 31,
		textAlign: "center",
	},
	weekMarkers: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginTop: 5,
	},
	markerSlot: {
		width: 31,
		height: 31,
		alignItems: "center",
		justifyContent: "center",
	},
	doneMarker: {
		width: 30,
		height: 30,
		borderRadius: 15,
		backgroundColor: "#A74700",
		alignItems: "center",
		justifyContent: "center",
	},
	checkmark: {
		color: "#FFFFFF",
		fontFamily: "Nunito_700Bold",
		fontSize: 23,
		lineHeight: 27,
	},
	emptyMarker: {
		width: 30,
		height: 30,
		borderRadius: 15,
		borderWidth: 2,
		borderColor: "#BDB6D0",
		backgroundColor: "#FFFFFF",
	},
	todayMarker: { borderColor: "#A74700" },
	missedMarker: {
		width: 30,
		height: 30,
		borderRadius: 15,
		backgroundColor: "#FCE3E8",
		alignItems: "center",
		justifyContent: "center",
	},
	missedText: {
		color: "#B3133C",
		fontFamily: "Nunito_700Bold",
		fontSize: 23,
		lineHeight: 27,
	},
	notScheduled: {
		color: "#8F899E",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
	},
	hint: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		lineHeight: 19,
		marginTop: 2,
	},
	empty: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
		textAlign: "center",
		padding: 28,
	},
	tabSafe: { backgroundColor: "#FFFFFF" },
});
