import { useState } from "react";
import { router, useLocalSearchParams, type Href } from "expo-router";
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
import { useTaskStore } from "@/features/tasks/store/TaskStoreProvider";
import { formatTaskDate } from "@/features/tasks/taskUtils";
import GoalPageHeader from "../components/GoalPageHeader";
import { useGoalStore } from "../store/GoalStoreProvider";

function formatDate(date: Date) {
	return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}
function parseDate(value: string) {
	const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
	return match
		? new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]))
		: new Date(2026, 11, 16);
}

export default function MilestoneFormView() {
	const { goalId, milestoneId } = useLocalSearchParams<{
		goalId: string;
		milestoneId?: string;
	}>();
	const goalStore = useGoalStore();
	const taskStore = useTaskStore();
	const goal = goalStore.goals.find((item) => String(item.id) === goalId);
	const milestone = goalStore.milestones.find(
		(item) =>
			String(item.id) === milestoneId && String(item.goal_id) === goalId,
	);
	const [title, setTitle] = useState(milestone?.title ?? "");
	const [deadline, setDeadline] = useState(
		milestone?.deadline_at ? formatTaskDate(milestone.deadline_at) : "",
	);
	const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>(() =>
		milestone
			? taskStore.tasks
					.filter((task) => task.milestone_id === milestone.id)
					.map((task) => task.id)
			: [],
	);
	const [calendarOpen, setCalendarOpen] = useState(false);
	const [calendarMonth, setCalendarMonth] = useState(() =>
		parseDate(deadline || "16/12/2026"),
	);
	const [error, setError] = useState("");
	const firstWeekday =
		(new Date(
			calendarMonth.getFullYear(),
			calendarMonth.getMonth(),
			1,
		).getDay() +
			6) %
		7;
	const calendarDays = Array.from({ length: 42 }, (_, index) => {
		const day = new Date(
			calendarMonth.getFullYear(),
			calendarMonth.getMonth(),
			index - firstWeekday + 1,
		);
		return day.getMonth() === calendarMonth.getMonth() ? day : null;
	});
	const linkableTasks = taskStore.tasks.filter(
		(task) =>
			task.parent_task_id === null &&
			task.archived_at === null &&
			(task.goal_id === goalId || selectedTaskIds.includes(task.id)),
	);

	function toggleTask(taskId: string) {
		setSelectedTaskIds((current) =>
			current.includes(taskId)
				? current.filter((id) => id !== taskId)
				: [...current, taskId],
		);
	}

	function save() {
		if (!title.trim() || !goal) {
			setError("Add a title for this milestone.");
			return;
		}
		const date = deadline ? parseDate(deadline) : null;
		const deadlineAt = date
			? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T23:59:00+01:00`
			: null;
		const savedMilestoneId = milestone
			? milestone.id
			: goalStore.addMilestone(goal.id, {
					title: title.trim(),
					deadline_at: deadlineAt,
				});
		if (milestone)
			goalStore.updateMilestone(milestone.id, {
				title: title.trim(),
				deadline_at: deadlineAt,
			});
		taskStore.tasks
			.filter(
				(task) =>
					task.parent_task_id === null &&
					(task.milestone_id === savedMilestoneId ||
						selectedTaskIds.includes(task.id)),
			)
			.forEach((task) => {
				const selected = selectedTaskIds.includes(task.id);
				taskStore.updateTask(task.id, {
					title: task.title,
					description: task.description,
					category_id: task.category_id,
					status: task.status,
					priority: task.priority,
					deadline_at: task.deadline_at,
					goal_id: selected ? goal.id : task.goal_id,
					milestone_id: selected ? savedMilestoneId : null,
				});
			});
		router.replace({
			pathname: "/goals/[goalId]" as Href,
			params: { goalId: String(goal.id) },
		} as Href);
	}

	function remove() {
		if (!milestone || !goal) return;
		taskStore.tasks
			.filter((task) => task.milestone_id === milestone.id)
			.forEach((task) =>
				taskStore.updateTask(task.id, {
					title: task.title,
					description: task.description,
					category_id: task.category_id,
					status: task.status,
					priority: task.priority,
					deadline_at: task.deadline_at,
					milestone_id: null,
				}),
			);
		goalStore.deleteMilestone(milestone.id);
		router.replace({
			pathname: "/goals/[goalId]" as Href,
			params: { goalId: String(goal.id) },
		} as Href);
	}

	if (!goal)
		return (
			<MainBackground>
				<SafeAreaView style={styles.safeArea}>
					<Text style={styles.error}>Goal not found.</Text>
				</SafeAreaView>
			</MainBackground>
		);

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<View style={styles.page}>
					<View style={styles.stickyHeader}>
						<GoalPageHeader
							title={milestone ? "Edit milestone" : "Milestone"}
						/>
					</View>
					<ScrollView
						contentContainerStyle={styles.content}
						keyboardShouldPersistTaps="handled"
						showsVerticalScrollIndicator={false}
					>
						<Text style={styles.label}>Title</Text>
						<TextInput
							value={title}
							onChangeText={setTitle}
							placeholder="Milestone title"
							placeholderTextColor="#77747F"
							style={styles.input}
							maxLength={50}
						/>
						<Text style={styles.label}>Deadline (optional)</Text>
						<Pressable
							style={styles.field}
							onPress={() => {
								setCalendarMonth(
									parseDate(deadline || "16/12/2026"),
								);
								setCalendarOpen(true);
							}}
							accessibilityRole="button"
							accessibilityLabel="Choose milestone deadline"
						>
							<Text
								style={[
									styles.fieldText,
									!deadline && styles.placeholder,
								]}
							>
								{deadline || "DD/MM/YYYY"}
							</Text>
							<Text style={styles.calendarIcon}>▦</Text>
						</Pressable>
						<Text style={styles.sectionTitle}>
							Link tasks (optional)
						</Text>
						<View style={styles.taskList}>
							{linkableTasks.map((task, index) => {
								const checked = selectedTaskIds.includes(
									task.id,
								);
								return (
									<Pressable
										key={task.id}
										accessibilityRole="checkbox"
										accessibilityState={{ checked }}
										onPress={() => toggleTask(task.id)}
										style={[
											styles.taskRow,
											index ===
												linkableTasks.length - 1 &&
												styles.lastRow,
										]}
									>
										<Text
											numberOfLines={1}
											style={styles.taskTitle}
										>
											{task.title}
										</Text>
										<View
											style={[
												styles.checkbox,
												checked &&
													styles.checkboxSelected,
											]}
										>
											{checked ? (
												<Text
													style={styles.checkboxMark}
												>
													✓
												</Text>
											) : null}
										</View>
									</Pressable>
								);
							})}
							{!linkableTasks.length ? (
								<Text style={styles.emptyTasks}>
									No tasks to link yet.
								</Text>
							) : null}
						</View>
						{error ? (
							<Text
								accessibilityRole="alert"
								style={styles.error}
							>
								{error}
							</Text>
						) : null}
					</ScrollView>
					<View style={styles.bottomActions}>
						<Pressable onPress={save} style={styles.saveButton}>
							<Text style={styles.saveText}>
								{milestone ? "Save changes" : "Save milestone"}
							</Text>
						</Pressable>
						{milestone ? (
							<Pressable
								onPress={remove}
								style={styles.deleteButton}
							>
								<Text style={styles.deleteText}>
									Delete milestone
								</Text>
							</Pressable>
						) : null}
					</View>
					<Modal
						visible={calendarOpen}
						transparent
						animationType="fade"
						onRequestClose={() => setCalendarOpen(false)}
					>
						<View style={styles.modalBackdrop}>
							<Pressable
								style={StyleSheet.absoluteFill}
								onPress={() => setCalendarOpen(false)}
								accessibilityLabel="Close calendar"
							/>
							<View style={styles.calendarCard}>
								<View style={styles.calendarHeader}>
									<Pressable
										style={styles.monthButton}
										onPress={() =>
											setCalendarMonth(
												new Date(
													calendarMonth.getFullYear(),
													calendarMonth.getMonth() -
														1,
													1,
												),
											)
										}
										accessibilityLabel="Previous month"
									>
										<Text style={styles.monthArrow}>‹</Text>
									</Pressable>
									<Text style={styles.monthTitle}>
										{calendarMonth.toLocaleDateString(
											"en",
											{ month: "long", year: "numeric" },
										)}
									</Text>
									<Pressable
										style={styles.monthButton}
										onPress={() =>
											setCalendarMonth(
												new Date(
													calendarMonth.getFullYear(),
													calendarMonth.getMonth() +
														1,
													1,
												),
											)
										}
										accessibilityLabel="Next month"
									>
										<Text style={styles.monthArrow}>›</Text>
									</Pressable>
								</View>
								<View style={styles.calendarGrid}>
									{["M", "T", "W", "T", "F", "S", "S"].map(
										(day, index) => (
											<Text
												key={`${day}-${index}`}
												style={styles.weekday}
											>
												{day}
											</Text>
										),
									)}
									{calendarDays.map((day, index) =>
										day ? (
											<Pressable
												key={index}
												onPress={() => {
													setDeadline(
														formatDate(day),
													);
													setCalendarOpen(false);
												}}
												style={[
													styles.calendarDay,
													deadline ===
														formatDate(day) &&
														styles.calendarDaySelected,
												]}
											>
												<Text
													style={[
														styles.calendarDayText,
														deadline ===
															formatDate(day) &&
															styles.calendarDayTextSelected,
													]}
												>
													{day.getDate()}
												</Text>
											</Pressable>
										) : (
											<View
												key={index}
												style={styles.calendarDay}
											/>
										),
									)}
								</View>
								<View style={styles.calendarActions}>
									<Pressable
										style={styles.clearDeadline}
										onPress={() => {
											setDeadline("");
											setCalendarOpen(false);
										}}
									>
										<Text style={styles.calendarDoneText}>
											Clear deadline
										</Text>
									</Pressable>
									<Pressable
										style={styles.calendarDone}
										onPress={() => setCalendarOpen(false)}
									>
										<Text style={styles.calendarDoneText}>
											Done
										</Text>
									</Pressable>
								</View>
							</View>
						</View>
					</Modal>
				</View>
			</SafeAreaView>
		</MainBackground>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	page: { flex: 1 },
	stickyHeader: { paddingHorizontal: 20, paddingTop: 8 },
	content: { paddingHorizontal: 20, paddingBottom: 20 },
	label: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
		lineHeight: 20,
		marginTop: 13,
		marginBottom: 6,
	},
	input: {
		minHeight: 48,
		paddingHorizontal: 14,
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 20,
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 15,
	},
	field: {
		minHeight: 48,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 14,
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 20,
	},
	fieldText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	placeholder: { color: "#77747F", fontSize: 15 },
	calendarIcon: { color: "#0D746B", fontSize: 18 },
	sectionTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 15,
		marginTop: 18,
		marginBottom: 10,
	},
	taskList: {
		overflow: "hidden",
		backgroundColor: "#FFFFFF",
		borderWidth: 2,
		borderColor: "#D2C2F8",
		borderBottomWidth: 6,
		borderRadius: 23,
	},
	taskRow: {
		minHeight: 50,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 12,
		paddingHorizontal: 14,
		borderBottomWidth: 1,
		borderBottomColor: "#E7E1F1",
	},
	lastRow: { borderBottomWidth: 0 },
	taskTitle: {
		flex: 1,
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	checkbox: {
		width: 22,
		height: 22,
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 1,
		borderColor: "#827D8C",
		borderRadius: 3,
	},
	checkboxSelected: { backgroundColor: "#0D746B", borderColor: "#0D746B" },
	checkboxMark: {
		color: "#FFFFFF",
		fontFamily: "Nunito_700Bold",
		fontSize: 17,
		lineHeight: 20,
	},
	emptyTasks: {
		padding: 18,
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
	},
	error: {
		color: "#B3133C",
		fontFamily: "Nunito_600SemiBold",
		fontSize: 13,
		marginTop: 8,
	},
	bottomActions: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
	saveButton: {
		height: 56,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#0D746B",
		borderRadius: 28,
		borderBottomWidth: 4,
		borderBottomColor: "#2E1868",
	},
	saveText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 16,
	},
	deleteButton: {
		height: 50,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 8,
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 26,
	},
	deleteText: {
		color: "#0D746B",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
	},
	modalBackdrop: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		padding: 24,
		backgroundColor: "rgba(23, 19, 42, 0.45)",
	},
	calendarCard: {
		width: "100%",
		maxWidth: 360,
		padding: 18,
		backgroundColor: "#FFFFFF",
		borderRadius: 24,
		borderWidth: 1,
		borderColor: "#D2C2F8",
	},
	calendarHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 14,
	},
	monthButton: {
		width: 40,
		height: 40,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 20,
		backgroundColor: "#F3EEFF",
	},
	monthArrow: { color: "#0D746B", fontSize: 30, lineHeight: 34 },
	monthTitle: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 17,
	},
	calendarGrid: {
		flexDirection: "row",
		flexWrap: "wrap",
		justifyContent: "space-between",
	},
	weekday: {
		width: "14.28%",
		height: 32,
		textAlign: "center",
		textAlignVertical: "center",
		color: "#5C5572",
		fontFamily: "Nunito_700Bold",
		fontSize: 12,
	},
	calendarDay: {
		width: "14.28%",
		height: 40,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 20,
	},
	calendarDaySelected: { backgroundColor: "#0D746B" },
	calendarDayText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	calendarDayTextSelected: { color: "#FFFFFF", fontFamily: "Nunito_700Bold" },
	calendarActions: { flexDirection: "row", gap: 8, marginTop: 12 },
	clearDeadline: {
		flex: 1,
		height: 44,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#F3EEFF",
		borderRadius: 16,
	},
	calendarDone: {
		flex: 1,
		height: 44,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#E5F3F1",
		borderRadius: 16,
	},
	calendarDoneText: {
		color: "#0D746B",
		fontFamily: "Nunito_700Bold",
		fontSize: 13,
	},
});
