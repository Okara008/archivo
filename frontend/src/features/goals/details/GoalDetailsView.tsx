import { router, useLocalSearchParams, type Href } from "expo-router";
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
import { useTaskStore } from "@/features/tasks/store/TaskStoreProvider";
import GoalPageHeader from "../components/GoalPageHeader";
import { useGoalStore } from "../store/GoalStoreProvider";
import { useGoalDetailsViewModel } from "./useGoalDetailsViewModel";

function ProgressBar({ value }: { value: number }) {
	return (
		<View style={styles.progressTrack}>
			<View style={[styles.progressFill, { width: `${value}%` }]} />
		</View>
	);
}

export default function GoalDetailsView() {
	const { goalId } = useLocalSearchParams<{ goalId: string }>();
	const details = useGoalDetailsViewModel(goalId);
	const goalStore = useGoalStore();
	const taskStore = useTaskStore();

	if (!details.goal) {
		return (
			<MainBackground>
				<SafeAreaView style={styles.safeArea}>
					<Text style={styles.missing}>Goal not found.</Text>
				</SafeAreaView>
			</MainBackground>
		);
	}
	const goal = details.goal;
	const goalPath = `/goals/${goal.id}/milestone/new` as Href;

	function deleteGoal() {
		taskStore.tasks
			.filter((task) => task.goal_id === goal.id)
			.forEach((task) =>
				taskStore.updateTask(task.id, {
					title: task.title,
					description: task.description,
					category_id: task.category_id,
					status: task.status,
					priority: task.priority,
					deadline_at: task.deadline_at,
					goal_id: null,
					milestone_id: null,
				}),
			);
		goalStore.deleteGoal(goal.id);
		router.replace("/goals" as Href);
	}

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<View style={styles.page}>
					<View style={styles.stickyHeader}>
						<GoalPageHeader
							title="Goal details"
							right={
								<Pressable
									style={styles.editButton}
									onPress={() =>
										router.push({
											pathname:
												"/goals/[goalId]/edit" as Href,
											params: { goalId: String(goal.id) },
										} as Href)
									}
								>
									<Text style={styles.editText}>Edit</Text>
								</Pressable>
							}
						/>
					</View>
					<ScrollView
						contentContainerStyle={styles.content}
						showsVerticalScrollIndicator={false}
					>
						<ScrollView
							horizontal
							nestedScrollEnabled
							showsHorizontalScrollIndicator={false}
							style={styles.goalTitleScroll}
						>
							<Text numberOfLines={1} style={styles.goalTitle}>
								{goal.title}
							</Text>
						</ScrollView>
						{goal.description ? (
							<ScrollView
								nestedScrollEnabled
								showsVerticalScrollIndicator={false}
								style={styles.descriptionScroll}
							>
								<Text style={styles.description}>
									{goal.description}
								</Text>
							</ScrollView>
						) : null}
						<Text style={styles.metadata}>
							{goal.term === "short" ? "Short term" : "Long term"}{" "}
							· {details.categoryName} ·{" "}
							{goal.priority[0].toUpperCase() +
								goal.priority.slice(1)}{" "}
							priority · Due {details.deadlineLabel}
						</Text>

						<View style={styles.progressCard}>
							<View style={styles.progressLabels}>
								<Text style={styles.progressCopy}>
									{details.completedCount} of{" "}
									{details.milestones.length} milestones
								</Text>
								<Text style={styles.progressPercent}>
									{details.progress}%
								</Text>
							</View>
							<ProgressBar value={details.progress} />
						</View>

						<Text style={styles.sectionTitle}>Milestones</Text>
						<View style={styles.milestoneList}>
							{details.milestones.map((milestone, index) => (
								<View
									key={milestone.id}
									style={[
										styles.milestoneRow,
										index ===
											details.milestones.length - 1 &&
											styles.lastRow,
									]}
								>
									<Pressable
										accessibilityRole="checkbox"
										accessibilityState={{
											checked:
												milestone.completed_at !== null,
										}}
										onPress={() =>
											goalStore.setMilestoneCompleted(
												milestone.id,
												milestone.completed_at === null,
											)
										}
										style={[
											styles.check,
											milestone.completed_at !== null &&
												styles.checkDone,
										]}
									>
										{milestone.completed_at !== null ? (
											<Text style={styles.checkmark}>
												✓
											</Text>
										) : null}
									</Pressable>
									<View style={styles.milestoneCopy}>
										<ScrollView
											nestedScrollEnabled
											showsVerticalScrollIndicator={false}
											style={styles.milestoneTitleScroll}
										>
											<Text style={styles.milestoneTitle}>
												{milestone.title}
											</Text>
										</ScrollView>
										<Text style={styles.milestoneMeta}>
											{milestone.deadlineLabel} ·{" "}
											{milestone.taskCount}{" "}
											{milestone.taskCount === 1
												? "task"
												: "tasks"}
										</Text>
									</View>
									<Pressable
										style={styles.milestoneEdit}
										onPress={() =>
											router.push({
												pathname:
													"/goals/[goalId]/milestone/[milestoneId]" as Href,
												params: {
													goalId: String(goal.id),
													milestoneId: String(
														milestone.id,
													),
												},
											} as Href)
										}
									>
										<Text style={styles.milestoneEditText}>
											Edit
										</Text>
									</Pressable>
								</View>
							))}
							{!details.milestones.length ? (
								<Text style={styles.emptyMilestone}>
									No milestones yet.
								</Text>
							) : null}
						</View>
						<Pressable
							style={styles.addMilestone}
							onPress={() => router.push(goalPath)}
						>
							<Text style={styles.addMilestoneText}>
								+ Add milestone
							</Text>
						</Pressable>

						<Text style={styles.sectionTitle}>Linked tasks</Text>
						<View style={styles.linkedTaskList}>
							{details.linkedTasks.map((task, index) => (
								<View
									key={task.id}
									style={[
										styles.linkedTaskRow,
										index ===
											details.linkedTasks.length - 1 &&
											styles.lastRow,
									]}
								>
									<Text style={styles.linkedTaskTitle}>
										{task.title}
									</Text>
									<Text style={styles.linkedTaskStatus}>
										{task.status === "completed"
											? "Completed"
											: task.status === "in_progress"
												? "In progress"
												: "Pending"}
									</Text>
								</View>
							))}
							{!details.linkedTasks.length ? (
								<Text style={styles.emptyMilestone}>
									No linked tasks.
								</Text>
							) : null}
						</View>
					</ScrollView>
					<View style={styles.bottomActions}>
						<Pressable
							style={styles.completeButton}
							onPress={() =>
								goalStore.setGoalCompleted(
									goal.id,
									goal.completed_at === null,
								)
							}
						>
							<Text style={styles.completeText}>
								{goal.completed_at === null
									? "Mark goal as completed"
									: "Mark goal as active"}
							</Text>
						</Pressable>
						<View style={styles.secondaryActions}>
							<Pressable
								style={styles.secondaryButton}
								onPress={() => {
									goalStore.archiveGoal(
										goal.id,
										goal.archived_at === null,
									);
									router.replace("/goals" as Href);
								}}
							>
								<Text style={styles.archiveText}>
									{goal.archived_at === null
										? "Archive"
										: "Restore"}
								</Text>
							</Pressable>
							<Pressable
								style={styles.secondaryButton}
								onPress={deleteGoal}
							>
								<Text style={styles.deleteText}>
									Delete goal
								</Text>
							</Pressable>
						</View>
					</View>
				</View>
			</SafeAreaView>
		</MainBackground>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	page: { flex: 1 },
	stickyHeader: { paddingHorizontal: 20, paddingTop: 8 },
	content: { paddingHorizontal: 20, paddingBottom: 18 },
	goalTitleScroll: { flexGrow: 0, marginTop: 3 },
	goalTitle: {
		flexShrink: 0,
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 24,
		lineHeight: 31,
	},
	descriptionScroll: {
		flexGrow: 0,
		maxHeight: 100,
		marginTop: 8,
		marginBottom: 2,
	},
	description: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		lineHeight: 20,
	},
	metadata: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
		lineHeight: 19,
		marginTop: 14,
	},
	progressCard: {
		padding: 14,
		marginTop: 16,
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		borderRadius: 23,
	},
	progressLabels: {
		flexDirection: "row",
		justifyContent: "space-between",
		marginBottom: 9,
	},
	progressCopy: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	progressPercent: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
	},
	progressTrack: {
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
	sectionTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 15,
		lineHeight: 22,
		marginTop: 18,
		marginBottom: 10,
	},
	milestoneList: {
		overflow: "hidden",
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		borderRadius: 23,
	},
	milestoneRow: {
		minHeight: 66,
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderBottomWidth: 1,
		borderBottomColor: "#E7E1F1",
	},
	lastRow: { borderBottomWidth: 0 },
	check: {
		width: 22,
		height: 22,
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 2,
		borderColor: "#B9B1CB",
		borderRadius: 12,
	},
	checkDone: { backgroundColor: "#0D746B", borderColor: "#0D746B" },
	checkmark: {
		color: "#FFFFFF",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
		lineHeight: 17,
	},
	milestoneCopy: { flex: 1, minWidth: 0 },
	milestoneTitleScroll: { flexGrow: 0, maxHeight: 100 },
	milestoneTitle: {
		minHeight: 20,
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		lineHeight: 20,
	},
	milestoneMeta: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		lineHeight: 18,
		marginTop: 2,
	},
	milestoneEdit: {
		minWidth: 48,
		height: 44,
		paddingHorizontal: 10,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 24,
	},
	milestoneEditText: {
		color: "#0D746B",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
	},
	emptyMilestone: {
		padding: 18,
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
	},
	addMilestone: {
		height: 46,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 12,
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 24,
	},
	addMilestoneText: {
		color: "#0D746B",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	linkedTaskList: {
		overflow: "hidden",
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		borderRadius: 23,
	},
	linkedTaskRow: {
		minHeight: 64,
		justifyContent: "center",
		paddingHorizontal: 14,
		paddingVertical: 10,
		borderBottomWidth: 1,
		borderBottomColor: "#E7E1F1",
	},
	linkedTaskTitle: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	linkedTaskStatus: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		marginTop: 3,
	},
	bottomActions: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
	completeButton: {
		height: 56,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#0D746B",
		borderRadius: 28,
		borderBottomWidth: 4,
		borderBottomColor: "#2E1868",
	},
	completeText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 16,
	},
	secondaryActions: { flexDirection: "row", gap: 8, marginTop: 8 },
	secondaryButton: {
		flex: 1,
		height: 44,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 24,
	},
	archiveText: {
		color: "#0D746B",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	deleteText: {
		color: "#B3133C",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	editButton: {
		minWidth: 48,
		height: 44,
		paddingHorizontal: 14,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 24,
	},
	editText: {
		color: "#0D746B",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	missing: {
		color: "#17132A",
		textAlign: "center",
		marginTop: 30,
		fontFamily: "Nunito_700Bold",
		fontSize: 20,
	},
});
