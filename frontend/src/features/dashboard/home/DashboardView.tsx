import {
	Pressable,
	ScrollView,
	StatusBar,
	StyleSheet,
	Text,
	View,
} from "react-native";
import { Image } from "expo-image";
import { router, Link, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "../components/DashboardTabBar";
import { useDashboardViewModel } from "./useDashboardViewModel";
import { useHabitStore } from "@/features/habits/store/HabitStoreProvider";
import { getClientDateContext } from "@/lib/dateContext";

function BrandHeader() {
	return (
		<View style={styles.header}>
			<Image
				source={require("../../../../assets/logo/logo.png")}
				style={styles.logo}
				contentFit="contain"
				contentPosition="left"
				accessibilityLabel="Archievo"
			/>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Notifications"
				onPress={() => router.push("/notifications")}
				style={styles.bellButton}
			>
				<Svg width={25} height={25} viewBox="0 0 24 24" fill="none">
					<Path
						d="M18 9a6 6 0 0 0-12 0c0 7-2.5 7-2.5 9h17C20.5 16 18 16 18 9ZM9.5 21h5"
						stroke="#17132A"
						strokeWidth={1.8}
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</Svg>
			</Pressable>
		</View>
	);
}

function ProgressRing({ percent }: { percent: number }) {
	const radius = 27;
	const circumference = 2 * Math.PI * radius;
	return (
		<View style={styles.ringWrap}>
			<Svg
				width={68}
				height={68}
				viewBox="0 0 68 68"
				style={styles.ringSvg}
			>
				<Circle
					cx={34}
					cy={34}
					r={radius}
					stroke="#8E6DE1"
					strokeWidth={8}
					fill="none"
				/>
				<Circle
					cx={34}
					cy={34}
					r={radius}
					stroke="#FFD53D"
					strokeWidth={8}
					fill="none"
					strokeLinecap="round"
					strokeDasharray={`${circumference}`}
					strokeDashoffset={circumference * (1 - percent / 100)}
					rotation={-90}
					origin="34, 34"
				/>
			</Svg>
			<Text style={styles.ringText}>{percent}%</Text>
		</View>
	);
}

function ProgressBar({ value }: { value: number }) {
	return (
		<View style={styles.progressTrack}>
			<View style={[styles.progressFill, { width: `${value}%` }]} />
		</View>
	);
}

function QuickAction({ label }: { label: string }) {
	const href =
		label === "+ Add Task"
			? "/tasks/new"
			: label === "+ Add Goal"
				? "/goals/new"
				: "/assistant";
	return (
		<Pressable
			accessibilityRole="button"
			onPress={() => router.push(href as Href)}
			style={({ pressed }) => [
				styles.quickAction,
				pressed && styles.pressed,
			]}
		>
			<Text style={styles.quickActionText}>{label}</Text>
		</Pressable>
	);
}

function DashboardEmptyState({ dateLabel }: { dateLabel: string }) {
	return (
		<View style={styles.emptyState}>
			<View style={styles.emptyContent}>
				<Image
					source={require("../../../../assets/logo/mascot.svg")}
					style={styles.emptyMascot}
					contentFit="contain"
					accessibilityLabel="Archievo mascot"
				/>
				<Text style={styles.emptyTitle}>Your dashboard is empty</Text>
				<Text style={styles.emptyCopy}>
					Add a task or a goal to get started, or ask the AI to show
					you how the app works.
				</Text>
				<Text style={styles.emptyDate}>{dateLabel}</Text>
			</View>
			<View style={styles.emptyActions}>
				<Link href="/profile" asChild>
					<Pressable
						accessibilityRole="button"
						style={StyleSheet.flatten([
							styles.profileButton,
							styles.emptyPrimary,
						])}
					>
						<Text style={styles.emptyPrimaryText}>
							Build Your Profile
						</Text>
					</Pressable>
				</Link>
				<View style={styles.emptyActionGrid}>
					<Link href="/tasks/new" asChild>
						<Pressable
							accessibilityRole="button"
							style={styles.emptyButton}
						>
							<Text style={styles.emptySecondaryText}>
								Add Task
							</Text>
						</Pressable>
					</Link>
					<Link href="/goals/new" asChild>
						<Pressable
							accessibilityRole="button"
							style={styles.emptyButton}
						>
							<Text style={styles.emptySecondaryText}>
								Add Goal
							</Text>
						</Pressable>
					</Link>
					<Link href="/habits/new" asChild>
						<Pressable
							accessibilityRole="button"
							style={styles.emptyButton}
						>
							<Text style={styles.emptySecondaryText}>
								Add Habit
							</Text>
						</Pressable>
					</Link>
					<Link href="/assistant" asChild>
						<Pressable
							accessibilityRole="button"
							style={styles.emptyButton}
						>
							<Text style={styles.emptySecondaryText}>
								Ask AI
							</Text>
						</Pressable>
					</Link>
				</View>
			</View>
		</View>
	);
}

function getGreeting() {
	const hour = new Date().getHours();
	if (hour < 12) return "Good morning";
	if (hour < 18) return "Good afternoon";
	return "Good evening";
}

export default function DashboardView() {
	const { data, isEmpty, weeklyProgress, bannerMessage, hasDisplayName } =
		useDashboardViewModel();
	const { toggleCheckIn } = useHabitStore();
	const today = getClientDateContext().currentDate;

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top"]}>
				<View style={styles.page}>
					<View style={styles.stickyHeader}>
						<BrandHeader />
					</View>
					<ScrollView
						contentContainerStyle={[
							styles.scrollContent,
							isEmpty && styles.emptyScrollContent,
						]}
						showsVerticalScrollIndicator={false}
					>
						{isEmpty ? (
							<DashboardEmptyState dateLabel={data.dateLabel} />
						) : (
							<>
								<View style={styles.greetingRow}>
									<Image
										source={require("../../../../assets/logo/mascot.svg")}
										style={styles.greetingMascot}
										contentFit="contain"
										accessibilityLabel="Archievo mascot"
									/>
									<View style={styles.greetingCard}>
										{!hasDisplayName ? (
											<>
												<Text
													style={
														styles.greetingMessage
													}
												>
													{getGreeting()}. Your
													profile doesn't have a name
													yet{" "}
													<Link
														href="/profile"
														style={
															styles.profilePromptInline
														}
													>
														Add now
													</Link>
												</Text>
												<Text
													style={styles.greetingDate}
												>
													{data.dateLabel}
												</Text>
											</>
										) : bannerMessage ? (
											<Text
												style={styles.greetingMessage}
											>
												{bannerMessage}
											</Text>
										) : null}
										{hasDisplayName ? (
											<Text style={styles.greetingDate}>
												{data.dateLabel}
											</Text>
										) : null}
									</View>
								</View>

								<View style={styles.quickActions}>
									<QuickAction label="+ Add Task" />
									<QuickAction label="+ Add Goal" />
									<QuickAction label="Ask AI" />
								</View>

								<Pressable
									accessibilityRole="button"
									accessibilityLabel={`Tasks. ${data.tasksCompleted} completed, ${data.tasksPending} pending. Open tasks.`}
									onPress={() =>
										router.push("/tasks" as Href)
									}
									style={({ pressed }) => [
										styles.taskSummary,
										pressed && styles.pressed,
									]}
								>
									<View style={styles.taskSummaryCopy}>
										<Text style={styles.taskSummaryLabel}>
											Tasks
										</Text>
										<Text style={styles.taskSummaryValue}>
											{data.tasksCompleted} completed ·{" "}
											{data.tasksPending} pending
										</Text>
									</View>
									<ProgressRing
										percent={data.taskCompletion}
									/>
								</Pressable>

								<View style={styles.streakRow}>
									<View style={styles.streakCard}>
										<Text style={styles.streakLabel}>
											♨ Task streak
										</Text>
										<Text style={styles.streakValue}>
											{data.taskStreakDays} days
										</Text>
									</View>
									<View style={styles.streakCard}>
										<Text style={styles.streakLabel}>
											✓ Habit streak
										</Text>
										<Text style={styles.streakValue}>
											{data.habitStreakDays} days
										</Text>
									</View>
								</View>

								<View style={styles.panel}>
									<View style={styles.panelHeader}>
										<Text style={styles.panelTitle}>
											Goals
										</Text>
										<Pressable
											accessibilityRole="link"
											onPress={() =>
												router.push("/goals" as Href)
											}
										>
											<Text style={styles.panelAction}>
												See all
											</Text>
										</Pressable>
									</View>
									{data.goals.map((goal) => (
										<View
											key={goal.title}
											style={styles.goalRow}
										>
											<View style={styles.goalTextRow}>
												<Text
													numberOfLines={1}
													style={styles.goalName}
												>
													{goal.title}
												</Text>
												<Text
													style={styles.goalPercent}
												>
													{goal.progress}%
												</Text>
											</View>
											<ProgressBar
												value={goal.progress}
											/>
										</View>
									))}
								</View>

								<View style={styles.panel}>
									<View style={styles.panelHeader}>
										<Text style={styles.panelTitle}>
											Today’s Habits
										</Text>
										<Text style={styles.panelAction}>
											{data.completedHabits} /{" "}
											{data.totalHabits} · See all
										</Text>
									</View>
									{data.habits.map((habit) => (
										<Pressable
											key={habit.id}
											accessibilityRole="checkbox"
											accessibilityLabel={`${habit.title}, ${habit.completed ? "completed today" : "not completed today"}`}
											accessibilityState={{
												checked: habit.completed,
											}}
											onPress={() =>
												toggleCheckIn(habit.id, today)
											}
											style={({ pressed }) => [
												styles.habitRow,
												pressed && styles.pressed,
											]}
										>
											<View
												style={[
													styles.habitCheck,
													habit.completed &&
														styles.habitCheckDone,
												]}
											>
												{habit.completed ? (
													<Text
														style={
															styles.habitCheckMark
														}
													>
														✓
													</Text>
												) : null}
											</View>
											<ScrollView
												nestedScrollEnabled
												showsVerticalScrollIndicator={
													false
												}
												style={styles.habitNameScroll}
											>
												<Text style={styles.habitName}>
													{habit.title}
												</Text>
											</ScrollView>
										</Pressable>
									))}
								</View>

								<View style={styles.panel}>
									<View style={styles.panelHeader}>
										<Text style={styles.panelTitle}>
											Upcoming
										</Text>
										<Text style={styles.panelAction}>
											Calendar
										</Text>
									</View>
									{data.upcoming.map((item) => (
										<View
											key={item.title}
											style={styles.upcomingItem}
										>
											<ScrollView
												nestedScrollEnabled
												showsVerticalScrollIndicator={
													false
												}
												style={
													styles.upcomingTitleScroll
												}
											>
												<Text
													style={styles.upcomingTitle}
												>
													{item.title}
												</Text>
											</ScrollView>
											<Text style={styles.upcomingDetail}>
												{item.detail}
											</Text>
										</View>
									))}
								</View>

								<View style={styles.panel}>
									<View style={styles.panelHeader}>
										<Text style={styles.panelTitle}>
											Progress this week
										</Text>
										<Text style={styles.panelAction}>
											Details
										</Text>
									</View>
									<View style={styles.goalTextRow}>
										<Text style={styles.goalName}>
											Tasks completed:{" "}
											{data.weeklyTasksCompleted} of{" "}
											{data.weeklyTasksTotal}
										</Text>
										<Text style={styles.goalPercent}>
											{weeklyProgress}%
										</Text>
									</View>
									<ProgressBar value={weeklyProgress} />
								</View>
							</>
						)}
					</ScrollView>
					<SafeAreaView edges={["bottom"]} style={styles.tabSafeArea}>
						<DashboardTabBar active="home" />
					</SafeAreaView>
				</View>
			</SafeAreaView>
		</MainBackground>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	page: { flex: 1 },
	scrollContent: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 18 },
	emptyScrollContent: { flexGrow: 1 },
	stickyHeader: { paddingHorizontal: 20, paddingTop: 8 },
	header: {
		height: 44,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		position: "relative",
	},
	logo: { width: 165, height: 42, alignSelf: "center" },
	bellButton: {
		position: "absolute",
		right: 0,
		width: 40,
		height: 40,
		alignItems: "center",
		justifyContent: "center",
	},
	greetingRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		marginTop: 18,
	},
	greetingMascot: { width: 62, height: 62 },
	greetingCard: {
		flex: 1,
		backgroundColor: "#FFF4C5",
		borderWidth: 2,
		borderColor: "#F6C934",
		borderRadius: 24,
		paddingHorizontal: 14,
		paddingVertical: 11,
	},
	greetingMessage: {
		color: "#4C3810",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
		lineHeight: 19,
	},
	profilePromptLink: {
		color: "#5B2FC0",
		fontFamily: "Nunito_700Bold",
		fontSize: 13,
		lineHeight: 19,
		marginTop: 5,
		textDecorationLine: "underline",
	},
	profilePromptInline: {
		color: "#5B2FC0",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
		lineHeight: 19,
		textDecorationLine: "underline",
	},
	greetingDate: {
		color: "#4C3810",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
		lineHeight: 19,
		marginTop: 2,
	},
	quickActions: {
		flexDirection: "row",
		gap: 8,
		marginTop: 14,
		marginBottom: 14,
	},
	quickAction: {
		flex: 1,
		height: 44,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 24,
	},
	quickActionText: {
		color: "#5B2FC0",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
	},
	taskSummary: {
		minHeight: 96,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		backgroundColor: "#5B2FC0",
		borderRadius: 26,
		paddingHorizontal: 18,
		paddingVertical: 14,
	},
	taskSummaryCopy: { flex: 1, paddingRight: 10 },
	taskSummaryLabel: {
		color: "#FFFFFF",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		lineHeight: 20,
	},
	taskSummaryValue: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 18,
		lineHeight: 24,
		marginTop: 2,
	},
	ringWrap: {
		width: 68,
		height: 68,
		alignItems: "center",
		justifyContent: "center",
	},
	ringSvg: { position: "absolute" },
	ringText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 14,
	},
	streakRow: {
		flexDirection: "row",
		gap: 10,
		marginTop: 14,
		marginBottom: 14,
	},
	streakCard: {
		flex: 1,
		minHeight: 66,
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderRadius: 22,
		paddingHorizontal: 14,
		paddingVertical: 10,
	},
	streakLabel: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		lineHeight: 18,
	},
	streakValue: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 19,
		lineHeight: 24,
		marginTop: 1,
	},
	panel: {
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderRadius: 24,
		padding: 15,
		marginBottom: 14,
	},
	panelHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 14,
	},
	panelTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 16,
		lineHeight: 22,
	},
	panelAction: {
		color: "#5B2FC0",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
		lineHeight: 19,
	},
	goalRow: { marginBottom: 12 },
	goalTextRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 8,
		marginBottom: 7,
	},
	goalName: {
		flex: 1,
		color: "#252137",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
		lineHeight: 19,
	},
	goalPercent: {
		color: "#252137",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
		lineHeight: 19,
	},
	progressTrack: {
		width: "100%",
		height: 6,
		overflow: "hidden",
		backgroundColor: "#EEEAF6",
		borderRadius: 4,
	},
	progressFill: {
		height: "100%",
		backgroundColor: "#5630AF",
		borderRadius: 4,
	},
	habitRow: {
		flexDirection: "row",
		alignItems: "center",
		minHeight: 44,
		gap: 10,
	},
	habitCheck: {
		width: 20,
		height: 20,
		borderRadius: 10,
		borderWidth: 2,
		borderColor: "#B9B1CB",
		alignItems: "center",
		justifyContent: "center",
	},
	habitCheckDone: { backgroundColor: "#5B2FC0", borderColor: "#5B2FC0" },
	habitCheckMark: {
		color: "#FFFFFF",
		fontFamily: "Nunito_700Bold",
		fontSize: 12,
		lineHeight: 15,
	},
	habitName: {
		color: "#252137",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		lineHeight: 21,
	},
	habitNameScroll: { flex: 1, maxHeight: 42 },
	upcomingItem: { marginBottom: 12 },
	upcomingTitleScroll: { flexGrow: 0, maxHeight: 84 },
	upcomingTitle: {
		color: "#252137",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		lineHeight: 21,
	},
	upcomingDetail: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		lineHeight: 18,
		marginTop: 2,
	},
	tabSafeArea: { backgroundColor: "#FFFFFF" },
	pressed: { opacity: 0.78 },
	emptyState: { flex: 1, justifyContent: "center", paddingVertical: 22 },
	emptyContent: {
		alignItems: "center",
		paddingHorizontal: 12,
		paddingBottom: 22,
	},
	emptyMascot: { width: 120, height: 120, marginBottom: 16 },
	emptyTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 22,
		lineHeight: 30,
		textAlign: "center",
	},
	emptyCopy: {
		color: "#252137",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
		lineHeight: 23,
		textAlign: "center",
		marginTop: 14,
	},
	emptyDate: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
		lineHeight: 19,
		textAlign: "center",
		marginTop: 8,
	},
	emptyActions: { gap: 10, paddingBottom: 16 },
	profileButton: {
		height: 56,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 28,
		borderBottomWidth: 4,
		borderBottomColor: "#32146B",
	},
	emptyActionGrid: {
		flexDirection: "row",
		flexWrap: "wrap",
		justifyContent: "space-between",
		rowGap: 10,
	},
	emptyButton: {
		width: "48%",
		height: 52,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderBottomWidth: 4,
		borderBottomColor: "#2E1868",
		borderRadius: 28,
	},
	emptyPrimary: { backgroundColor: "#5B2FC0", borderColor: "#5B2FC0" },
	emptyPrimaryText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 16,
	},
	emptySecondaryText: {
		color: "#5B2FC0",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 16,
	},
});
