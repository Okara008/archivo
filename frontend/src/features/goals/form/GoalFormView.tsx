import { useState } from "react";
import { router, useLocalSearchParams, type Href } from "expo-router";
import {
	Pressable,
	ScrollView,
	StatusBar,
	StyleSheet,
	Text,
	TextInput,
	View,
	Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import { useTaskStore } from "@/features/tasks/store/TaskStoreProvider";
import { formatTaskDate } from "@/features/tasks/taskUtils";
import GoalPageHeader from "../components/GoalPageHeader";
import {
	useGoalStore,
	type GoalPriority,
	type GoalTerm,
} from "../store/GoalStoreProvider";

const priorities: GoalPriority[] = ["low", "medium", "high"];
function formatDate(date: Date) {
	return `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}
function parseDate(value: string) {
	const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
	return match
		? new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]))
		: new Date(2026, 11, 16);
}
function initialDate(value: string | null | undefined) {
	return value ? formatTaskDate(value) : "";
}

export default function GoalFormView() {
	const { goalId } = useLocalSearchParams<{ goalId?: string }>();
	const goalStore = useGoalStore();
	const taskStore = useTaskStore();
	const editingGoal = goalStore.goals.find(
		(goal) => String(goal.id) === goalId,
	);
	const [title, setTitle] = useState(editingGoal?.title ?? "");
	const [description, setDescription] = useState(
		editingGoal?.description ?? "",
	);
	const [term, setTerm] = useState<GoalTerm>(editingGoal?.term ?? "short");
	const [categoryId, setCategoryId] = useState<string | null>(
		editingGoal?.category_id ?? goalStore.categories[0]?.id ?? null,
	);
	const [categoryOpen, setCategoryOpen] = useState(false);
	const [priority, setPriority] = useState<GoalPriority>(
		editingGoal?.priority ?? "medium",
	);
	const [deadline, setDeadline] = useState(
		initialDate(editingGoal?.deadline_at),
	);
	const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>(() =>
		editingGoal
			? taskStore.tasks
					.filter(
						(task) =>
							task.goal_id === editingGoal.id &&
							task.parent_task_id === null,
					)
					.map((task) => task.id)
			: [],
	);
	const [calendarOpen, setCalendarOpen] = useState(false);
	const [calendarMonth, setCalendarMonth] = useState(() =>
		parseDate(initialDate(editingGoal?.deadline_at)),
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
		(task) => task.parent_task_id === null && task.archived_at === null,
	);

	function save() {
		if (!title.trim()) {
			setError("Add a title for this goal.");
			return;
		}
		const date = deadline ? parseDate(deadline) : null;
		const goalDeadline = date
			? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T23:59:00+01:00`
			: null;
		const draft = {
			title: title.trim(),
			description: description.trim() || null,
			term,
			category_id: categoryId,
			priority,
			deadline_at: goalDeadline,
		};
		const savedGoalId = editingGoal
			? editingGoal.id
			: goalStore.addGoal(draft);
		if (editingGoal) goalStore.updateGoal(editingGoal.id, draft);
		taskStore.tasks
			.filter(
				(task) =>
					task.parent_task_id === null &&
					(task.goal_id === savedGoalId ||
						selectedTaskIds.includes(task.id)),
			)
			.forEach((task) => {
				const isSelected = selectedTaskIds.includes(task.id);
				taskStore.updateTask(task.id, {
					title: task.title,
					description: task.description,
					category_id: task.category_id,
					status: task.status,
					priority: task.priority,
					deadline_at: task.deadline_at,
					goal_id: isSelected ? savedGoalId : null,
					milestone_id: isSelected ? task.milestone_id : null,
				});
			});
		router.replace({
			pathname: "/goals/[goalId]" as Href,
			params: { goalId: String(savedGoalId) },
		} as Href);
	}

	function toggleTask(taskId: string) {
		setSelectedTaskIds((current) =>
			current.includes(taskId)
				? current.filter((id) => id !== taskId)
				: [...current, taskId],
		);
	}

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<View style={styles.page}>
					<View style={styles.stickyHeader}>
						<GoalPageHeader
							title={editingGoal ? "Edit goal" : "New goal"}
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
							placeholder="What do you want to achieve?"
							placeholderTextColor="#77747F"
							style={styles.input}
							maxLength={50}
						/>

						<Text style={styles.label}>Description</Text>
						<TextInput
							value={description}
							onChangeText={setDescription}
							placeholder="Why it matters"
							placeholderTextColor="#77747F"
							multiline
							scrollEnabled
							textAlignVertical="top"
							style={[styles.input, styles.descriptionInput]}
							maxLength={75}
						/>

						<Text style={styles.label}>Type</Text>
						<View style={styles.segment}>
							{(["short", "long"] as const).map((value) => (
								<Pressable
									key={value}
									onPress={() => setTerm(value)}
									style={[
										styles.segmentOption,
										term === value &&
											styles.segmentSelected,
									]}
								>
									<Text
										style={[
											styles.segmentText,
											term === value &&
												styles.segmentTextSelected,
										]}
									>
										{value === "short"
											? "Short term"
											: "Long term"}
									</Text>
								</Pressable>
							))}
						</View>

						<Text style={styles.label}>Category</Text>
						<Pressable
							style={styles.field}
							onPress={() => setCategoryOpen((open) => !open)}
							accessibilityRole="button"
							accessibilityLabel="Choose goal category"
						>
							<Text style={styles.fieldText}>
								{goalStore.categories.find(
									(category) => category.id === categoryId,
								)?.name ?? "Choose a category"}
							</Text>
							<Text style={styles.chevron}>
								{categoryOpen ? "⌃" : "⌄"}
							</Text>
						</Pressable>
						{categoryOpen ? (
							<View style={styles.categoryMenu}>
								{goalStore.categories.map((category) => (
									<Pressable
										key={category.id}
										style={styles.categoryOption}
										onPress={() => {
											setCategoryId(category.id);
											setCategoryOpen(false);
										}}
									>
										<Text style={styles.fieldText}>
											{category.name}
										</Text>
										{category.id === categoryId ? (
											<Text style={styles.checkText}>
												✓
											</Text>
										) : null}
									</Pressable>
								))}
							</View>
						) : null}
						<Pressable
							style={styles.manageButton}
							onPress={() =>
								router.push({
									pathname: "/tasks/categories",
									params: { kind: "goals" },
								} as Href)
							}
						>
							<Text style={styles.manageText}>
								Manage categories
							</Text>
						</Pressable>

						<Text style={styles.label}>Priority</Text>
						<View style={styles.segment}>
							{priorities.map((value) => (
								<Pressable
									key={value}
									onPress={() => setPriority(value)}
									style={[
										styles.segmentOption,
										priority === value &&
											styles.segmentSelected,
									]}
								>
									<Text
										style={[
											styles.segmentText,
											priority === value &&
												styles.segmentTextSelected,
										]}
									>
										{value[0].toUpperCase() +
											value.slice(1)}
									</Text>
								</Pressable>
							))}
						</View>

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
							accessibilityLabel={
								deadline
									? `Choose deadline, ${deadline}`
									: "Choose optional deadline"
							}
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
							Link existing tasks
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
								{editingGoal ? "Save changes" : "Save goal"}
							</Text>
						</Pressable>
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
										<Text style={styles.clearDeadlineText}>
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
	content: { paddingHorizontal: 20, paddingBottom: 18 },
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
	descriptionInput: {
		height: 112,
		minHeight: 112,
		maxHeight: 112,
		lineHeight: 20,
		paddingVertical: 12,
	},
	segment: {
		flexDirection: "row",
		backgroundColor: "#FFFFFF",
		borderRadius: 20,
		padding: 4,
	},
	segmentOption: {
		flex: 1,
		height: 44,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 15,
	},
	segmentSelected: { backgroundColor: "#0D746B" },
	segmentText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
	},
	segmentTextSelected: { color: "#FFFFFF", fontFamily: "Nunito_600SemiBold" },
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
	chevron: { color: "#0D746B", fontFamily: "Nunito_700Bold", fontSize: 19 },
	categoryMenu: {
		overflow: "hidden",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 16,
		marginTop: 5,
	},
	categoryOption: {
		minHeight: 44,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 12,
		borderBottomWidth: 1,
		borderBottomColor: "#EEEAF6",
	},
	checkText: { color: "#0D746B", fontFamily: "Nunito_700Bold", fontSize: 16 },
	manageButton: {
		height: 46,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 10,
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 24,
	},
	manageText: {
		color: "#0D746B",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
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
	clearDeadlineText: {
		color: "#0D746B",
		fontFamily: "Nunito_600SemiBold",
		fontSize: 13,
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
		fontSize: 14,
	},
});
