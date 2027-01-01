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
import TaskPageHeader from "../components/TaskPageHeader";
import {
	useTaskStore,
	type TaskPriority,
	type TaskStatus,
} from "../store/TaskStoreProvider";
import { formatTaskDateTime } from "../taskUtils";

const statusOptions: { key: TaskStatus; label: string }[] = [
	{ key: "todo", label: "Pending" },
	{ key: "in_progress", label: "In progress" },
	{ key: "completed", label: "Completed" },
];
const priorities: TaskPriority[] = ["low", "medium", "high"];
const repeats = ["Once", "Daily", "Weekly", "Monthly", "Custom"];
type SubtaskDraft = { key: string; title: string; taskId?: string };

function initialDate(taskDeadline: string | null | undefined) {
	if (taskDeadline) return formatTaskDateTime(taskDeadline).split(",")[0];
	const tomorrow = new Date();
	tomorrow.setDate(tomorrow.getDate() + 1);
	return formatDate(tomorrow);
}
function initialTime(taskDeadline: string | null | undefined) {
	return taskDeadline
		? (formatTaskDateTime(taskDeadline).split(",")[1]?.trim() ?? "12:00 PM")
		: "12:00 PM";
}
function toTimestamp(date: string, time: string) {
	const dateMatch = date.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
	const timeMatch = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
	if (!dateMatch || !timeMatch) return null;
	let hour = Number(timeMatch[1]) % 12;
	if (timeMatch[3].toUpperCase() === "PM") hour += 12;
	return `${dateMatch[3]}-${dateMatch[2].padStart(2, "0")}-${dateMatch[1].padStart(2, "0")}T${String(hour).padStart(2, "0")}:${timeMatch[2]}:00+01:00`;
}
function parseDate(value: string) {
	const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
	return match
		? new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]))
		: new Date(2026, 11, 16);
}
function formatDate(value: Date) {
	return `${String(value.getDate()).padStart(2, "0")}/${String(value.getMonth() + 1).padStart(2, "0")}/${value.getFullYear()}`;
}

export default function TaskFormView() {
	const params = useLocalSearchParams<{ taskId?: string }>();
	const store = useTaskStore();
	const editingTask = store.tasks.find(
		(task) => String(task.id) === params.taskId,
	);
	const [title, setTitle] = useState(editingTask?.title ?? "");
	const [description, setDescription] = useState(
		editingTask?.description ?? "",
	);
	const [categoryId, setCategoryId] = useState(
		editingTask?.category_id ?? store.categories[0]?.id ?? null,
	);
	const [status, setStatus] = useState<TaskStatus>(
		(editingTask?.status as TaskStatus | undefined) ?? "todo",
	);
	const [priority, setPriority] = useState<TaskPriority>(
		(editingTask?.priority as TaskPriority | undefined) ?? "medium",
	);
	const [date, setDate] = useState(initialDate(editingTask?.deadline_at));
	const [calendarMonth, setCalendarMonth] = useState(() =>
		parseDate(initialDate(editingTask?.deadline_at)),
	);
	const [calendarOpen, setCalendarOpen] = useState(false);
	const [timePickerOpen, setTimePickerOpen] = useState(false);
	const [categoryOpen, setCategoryOpen] = useState(false);
	const [time, setTime] = useState(initialTime(editingTask?.deadline_at));
	const [pickerHour, setPickerHour] = useState(12);
	const [pickerMinute, setPickerMinute] = useState(0);
	const [pickerPeriod, setPickerPeriod] = useState<"AM" | "PM">("PM");
	const [repeat, setRepeat] = useState("Once");
	const [subtaskInput, setSubtaskInput] = useState("");
	const [subtasks, setSubtasks] = useState<SubtaskDraft[]>(() =>
		editingTask
			? store.tasks
					.filter((task) => task.parent_task_id === editingTask.id)
					.map((task) => ({
						key: `task-${task.id}`,
						taskId: task.id,
						title: task.title,
					}))
			: [],
	);
	const [error, setError] = useState("");
	const monthStart = new Date(
		calendarMonth.getFullYear(),
		calendarMonth.getMonth(),
		1,
	);
	const firstWeekday = (monthStart.getDay() + 6) % 7;
	const calendarDays = Array.from({ length: 42 }, (_, index) => {
		const day = new Date(
			calendarMonth.getFullYear(),
			calendarMonth.getMonth(),
			index - firstWeekday + 1,
		);
		return day.getMonth() === calendarMonth.getMonth() ? day : null;
	});

	function addSubtask() {
		const value = subtaskInput.trim();
		if (!value) return;
		setSubtasks((current) => [
			...current,
			{ key: `new-${Date.now()}-${current.length}`, title: value },
		]);
		setSubtaskInput("");
	}

	function openTimePicker() {
		const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
		if (match) {
			setPickerHour(Number(match[1]));
			setPickerMinute(Number(match[2]));
			setPickerPeriod(match[3].toUpperCase() as "AM" | "PM");
		}
		setTimePickerOpen(true);
	}

	function savePickedTime() {
		setTime(
			`${pickerHour}:${String(pickerMinute).padStart(2, "0")} ${pickerPeriod}`,
		);
		setTimePickerOpen(false);
	}

	function save() {
		if (!title.trim()) {
			setError("Add a title for this task.");
			return;
		}
		const deadline = toTimestamp(date, time);
		const draft = {
			title: title.trim(),
			description: description.trim() || null,
			category_id: categoryId,
			status,
			priority,
			deadline_at: deadline,
			parent_task_id: editingTask?.parent_task_id ?? null,
			goal_id: editingTask?.goal_id ?? null,
			milestone_id: editingTask?.milestone_id ?? null,
		};
		if (editingTask) {
			store.updateTask(editingTask.id, draft);
			const existingSubtasks = store.tasks.filter(
				(task) => task.parent_task_id === editingTask.id,
			);
			const retainedIds = new Set(
				subtasks.flatMap((subtask) =>
					subtask.taskId === undefined ? [] : [subtask.taskId],
				),
			);
			existingSubtasks
				.filter((task) => !retainedIds.has(task.id))
				.forEach((task) => store.deleteTask(task.id));
			subtasks.forEach((subtask) => {
				const subtaskDraft = {
					title: subtask.title,
					description: null,
					category_id: categoryId,
					status: "todo" as const,
					priority: "medium" as const,
					deadline_at: null,
				};
				if (subtask.taskId === undefined)
					store.addTask({
						...subtaskDraft,
						parent_task_id: editingTask.id,
					});
				else store.updateTask(subtask.taskId, subtaskDraft);
			});
		} else {
			const taskId = store.addTask(draft);
			subtasks.forEach((subtask) =>
				store.addTask({
					title: subtask.title,
					description: null,
					category_id: categoryId,
					status: "todo",
					priority: "medium",
					deadline_at: null,
					parent_task_id: taskId,
				}),
			);
		}
		router.replace("/tasks" as Href);
	}

	return (
		<MainBackground>
			<StatusBar barStyle="dark-content" />
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<View style={styles.page}>
					<View style={styles.stickyHeader}>
						<TaskPageHeader
							title={editingTask ? "Edit task" : "New task"}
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
							placeholder="What needs doing?"
							placeholderTextColor="#77747F"
							style={styles.input}
							maxLength={50}
						/>

						<Text style={styles.label}>Description</Text>
						<TextInput
							value={description}
							onChangeText={setDescription}
							placeholder="Add details"
							placeholderTextColor="#77747F"
							multiline
							scrollEnabled
							textAlignVertical="top"
							style={[styles.input, styles.descriptionInput]}
							maxLength={75}
						/>

						<View style={styles.twoColumns}>
							<View style={styles.half}>
								<Text style={styles.label}>Category</Text>
								<View style={styles.categoryWrap}>
									<Pressable
										style={styles.selectField}
										onPress={() =>
											setCategoryOpen((open) => !open)
										}
										accessibilityRole="button"
										accessibilityLabel="Choose category"
									>
										<Text
											numberOfLines={1}
											style={styles.selectFieldText}
										>
											{store.categories.find(
												(category) =>
													category.id === categoryId,
											)?.name ?? "Choose"}
										</Text>
										<Text style={styles.dropdownChevron}>
											{categoryOpen ? "⌃" : "⌄"}
										</Text>
									</Pressable>
									{categoryOpen ? (
										<View style={styles.categoryMenu}>
											{store.categories.map(
												(category) => (
													<Pressable
														key={category.id}
														style={
															styles.categoryOption
														}
														onPress={() => {
															setCategoryId(
																category.id,
															);
															setCategoryOpen(
																false,
															);
														}}
													>
														<Text
															style={
																styles.selectFieldText
															}
														>
															{category.name}
														</Text>
														{category.id ===
														categoryId ? (
															<Text
																style={
																	styles.categorySelected
																}
															>
																✓
															</Text>
														) : null}
													</Pressable>
												),
											)}
										</View>
									) : null}
								</View>
							</View>
							<View style={styles.half}>
								<Text style={styles.label}>Status</Text>
								<Pressable
									style={styles.selectField}
									onPress={() =>
										setStatus(
											statusOptions[
												(statusOptions.findIndex(
													(option) =>
														option.key === status,
												) +
													1) %
													statusOptions.length
											].key,
										)
									}
								>
									<Text style={styles.selectFieldText}>
										{
											statusOptions.find(
												(option) =>
													option.key === status,
											)?.label
										}
									</Text>
								</Pressable>
							</View>
						</View>

						<Text style={styles.label}>Priority</Text>
						<View style={styles.segment}>
							{priorities.map((item) => (
								<Pressable
									key={item}
									onPress={() => setPriority(item)}
									style={[
										styles.segmentOption,
										priority === item &&
											styles.segmentActive,
									]}
								>
									<Text
										style={[
											styles.segmentText,
											priority === item &&
												styles.segmentActiveText,
										]}
									>
										{item[0].toUpperCase() + item.slice(1)}
									</Text>
								</Pressable>
							))}
						</View>

						<View style={styles.twoColumns}>
							<View style={styles.half}>
								<Text style={styles.label}>Date</Text>
								<Pressable
									style={styles.dateField}
									onPress={() => {
										setCalendarMonth(parseDate(date));
										setCalendarOpen(true);
									}}
									accessibilityRole="button"
									accessibilityLabel={`Choose date, ${date}`}
								>
									<Text style={styles.selectFieldText}>
										{date}
									</Text>
									<Text style={styles.calendarIcon}>▦</Text>
								</Pressable>
							</View>
							<View style={styles.half}>
								<Text style={styles.label}>Time</Text>
								<Pressable
									style={styles.dateField}
									onPress={openTimePicker}
									accessibilityRole="button"
									accessibilityLabel={`Choose time, ${time}`}
								>
									<Text style={styles.selectFieldText}>
										{time}
									</Text>
									<Text style={styles.calendarIcon}>◷</Text>
								</Pressable>
							</View>
						</View>

						<Text style={styles.label}>Repeat</Text>
						<ScrollView
							horizontal
							style={styles.repeatTray}
							showsHorizontalScrollIndicator={false}
							contentContainerStyle={styles.repeatRow}
						>
							{repeats.map((item) => (
								<Pressable
									key={item}
									onPress={() => setRepeat(item)}
									style={[
										styles.repeatOption,
										repeat === item && styles.segmentActive,
									]}
								>
									<Text
										style={[
											styles.repeatText,
											repeat === item &&
												styles.segmentActiveText,
										]}
									>
										{item}
									</Text>
								</Pressable>
							))}
						</ScrollView>
						{repeat === "Custom" ? (
							<View style={styles.twoColumns}>
								<View style={styles.half}>
									<Text style={styles.label}>
										Custom: every
									</Text>
									<TextInput
										defaultValue="2"
										keyboardType="number-pad"
										style={styles.input}
									/>
								</View>
								<View style={styles.half}>
									<Text style={styles.label}>Unit</Text>
									<TextInput
										defaultValue="weeks"
										style={styles.input}
									/>
								</View>
							</View>
						) : null}

						<Text style={styles.label}>Reminder</Text>
						<Pressable style={styles.selectField}>
							<Text style={styles.selectFieldText}>
								1 hour before
							</Text>
						</Pressable>

						<Text style={styles.label}>Subtasks</Text>
						<View style={styles.subtaskEntry}>
							<TextInput
								value={subtaskInput}
								onChangeText={setSubtaskInput}
								onSubmitEditing={addSubtask}
								returnKeyType="done"
								placeholder="Add a subtask (one level)"
								placeholderTextColor="#77747F"
								style={[styles.input, styles.subtaskInput]}
								maxLength={50}
							/>
							<Pressable
								accessibilityRole="button"
								accessibilityLabel="Add subtask"
								onPress={addSubtask}
								style={styles.subtaskAddButton}
							>
								<Text style={styles.subtaskAddText}>Add</Text>
							</Pressable>
						</View>
						{subtasks.length ? (
							<View style={styles.subtaskList}>
								{subtasks.map((subtask) => (
									<View
										key={subtask.key}
										style={styles.subtaskItem}
									>
										<Text style={styles.subtaskItemText}>
											{subtask.title}
										</Text>
										<Pressable
											accessibilityRole="button"
											accessibilityLabel={`Remove ${subtask.title}`}
											hitSlop={8}
											onPress={() =>
												setSubtasks((current) =>
													current.filter(
														(item) =>
															item.key !==
															subtask.key,
													),
												)
											}
											style={styles.subtaskRemoveButton}
										>
											<Text
												style={styles.subtaskRemoveText}
											>
												×
											</Text>
										</Pressable>
									</View>
								))}
							</View>
						) : null}
						<Text style={styles.help}>
							Recurring tasks create the next one automatically
							until you stop them.
						</Text>
						{error ? (
							<Text
								accessibilityRole="alert"
								style={styles.error}
							>
								{error}
							</Text>
						) : null}

						<Pressable onPress={save} style={styles.saveButton}>
							<Text style={styles.saveText}>
								{editingTask ? "Save changes" : "Save task"}
							</Text>
						</Pressable>
					</ScrollView>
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
										(weekday, index) => (
											<Text
												key={`${weekday}-${index}`}
												style={styles.weekday}
											>
												{weekday}
											</Text>
										),
									)}
									{calendarDays.map((day, index) => {
										const selected =
											day !== null &&
											formatDate(day) === date;
										return day ? (
											<Pressable
												key={index}
												onPress={() => {
													setDate(formatDate(day));
													setCalendarOpen(false);
												}}
												style={[
													styles.calendarDay,
													selected &&
														styles.calendarDaySelected,
												]}
											>
												<Text
													style={[
														styles.calendarDayText,
														selected &&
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
										);
									})}
								</View>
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
					</Modal>
					<Modal
						visible={timePickerOpen}
						transparent
						animationType="fade"
						onRequestClose={() => setTimePickerOpen(false)}
					>
						<View style={styles.modalBackdrop}>
							<Pressable
								style={StyleSheet.absoluteFill}
								onPress={() => setTimePickerOpen(false)}
								accessibilityLabel="Close time picker"
							/>
							<View style={styles.timeCard}>
								<Text style={styles.monthTitle}>
									Choose time
								</Text>
								<View style={styles.timeUnits}>
									<View style={styles.timeUnit}>
										<Text style={styles.timeUnitLabel}>
											Hour
										</Text>
										<Pressable
											style={styles.timeStep}
											onPress={() =>
												setPickerHour((hour) =>
													hour === 1 ? 12 : hour - 1,
												)
											}
											accessibilityLabel="Previous hour"
										>
											<Text style={styles.timeStepText}>
												−
											</Text>
										</Pressable>
										<Text style={styles.timeValue}>
											{pickerHour}
										</Text>
										<Pressable
											style={styles.timeStep}
											onPress={() =>
												setPickerHour((hour) =>
													hour === 12 ? 1 : hour + 1,
												)
											}
											accessibilityLabel="Next hour"
										>
											<Text style={styles.timeStepText}>
												+
											</Text>
										</Pressable>
									</View>
									<View style={styles.timeUnit}>
										<Text style={styles.timeUnitLabel}>
											Minute
										</Text>
										<Pressable
											style={styles.timeStep}
											onPress={() =>
												setPickerMinute(
													(minute) =>
														(minute + 55) % 60,
												)
											}
											accessibilityLabel="Previous minute"
										>
											<Text style={styles.timeStepText}>
												−
											</Text>
										</Pressable>
										<Text style={styles.timeValue}>
											{String(pickerMinute).padStart(
												2,
												"0",
											)}
										</Text>
										<Pressable
											style={styles.timeStep}
											onPress={() =>
												setPickerMinute(
													(minute) =>
														(minute + 5) % 60,
												)
											}
											accessibilityLabel="Next minute"
										>
											<Text style={styles.timeStepText}>
												+
											</Text>
										</Pressable>
									</View>
								</View>
								<View style={styles.periodTray}>
									{(["AM", "PM"] as const).map((period) => (
										<Pressable
											key={period}
											onPress={() =>
												setPickerPeriod(period)
											}
											style={[
												styles.periodOption,
												pickerPeriod === period &&
													styles.periodOptionSelected,
											]}
										>
											<Text
												style={[
													styles.periodText,
													pickerPeriod === period &&
														styles.periodTextSelected,
												]}
											>
												{period}
											</Text>
										</Pressable>
									))}
								</View>
								<Pressable
									style={styles.timeDone}
									onPress={savePickedTime}
								>
									<Text style={styles.calendarDoneText}>
										Set time
									</Text>
								</Pressable>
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
	stickyHeader: { paddingHorizontal: 20, paddingTop: 10 },
	content: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 22 },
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
	twoColumns: { flexDirection: "row", gap: 10 },
	half: { flex: 1, minWidth: 0 },
	categoryWrap: { position: "relative", zIndex: 3 },
	selectField: {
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
	selectFieldText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	dropdownChevron: {
		color: "#5B2FC0",
		fontFamily: "Nunito_700Bold",
		fontSize: 19,
		marginLeft: 4,
	},
	categoryMenu: {
		position: "absolute",
		top: 52,
		left: 0,
		right: 0,
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 16,
		overflow: "hidden",
		elevation: 5,
		zIndex: 4,
	},
	categoryOption: {
		minHeight: 44,
		paddingHorizontal: 12,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		borderBottomWidth: 1,
		borderBottomColor: "#EEEAF6",
	},
	categorySelected: {
		color: "#B83218",
		fontFamily: "Nunito_700Bold",
		fontSize: 16,
	},
	segment: {
		flexDirection: "row",
		backgroundColor: "#FFFFFF",
		borderRadius: 20,
		padding: 4,
	},
	segmentOption: {
		flex: 1,
		height: 40,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 15,
	},
	segmentActive: { backgroundColor: "#B83218" },
	segmentText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 13,
	},
	segmentActiveText: { color: "#FFFFFF", fontFamily: "Nunito_700Bold" },
	repeatTray: {
		height: 50,
		backgroundColor: "#FFFFFF",
		borderRadius: 20,
		overflow: "hidden",
	},
	repeatRow: {
		minWidth: "100%",
		height: 50,
		gap: 4,
		alignItems: "center",
		padding: 4,
	},
	repeatOption: {
		minWidth: 62,
		height: 40,
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 9,
		borderRadius: 14,
	},
	repeatText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
	},
	dateField: {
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
	calendarIcon: { color: "#5B2FC0", fontSize: 18 },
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
	monthArrow: { color: "#5B2FC0", fontSize: 30, lineHeight: 34 },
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
	calendarDaySelected: { backgroundColor: "#B83218" },
	calendarDayText: {
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	calendarDayTextSelected: { color: "#FFFFFF", fontFamily: "Nunito_700Bold" },
	calendarDone: {
		height: 44,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 12,
		backgroundColor: "#F3EEFF",
		borderRadius: 16,
	},
	calendarDoneText: {
		color: "#5B2FC0",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
	},
	timeCard: {
		width: "100%",
		maxWidth: 360,
		alignItems: "center",
		padding: 20,
		backgroundColor: "#FFFFFF",
		borderRadius: 24,
		borderWidth: 1,
		borderColor: "#D2C2F8",
	},
	timeUnits: {
		width: "100%",
		flexDirection: "row",
		justifyContent: "space-evenly",
		marginTop: 18,
	},
	timeUnit: { width: 92, alignItems: "center", gap: 8 },
	timeUnitLabel: {
		color: "#5C5572",
		fontFamily: "Nunito_600SemiBold",
		fontSize: 13,
	},
	timeStep: {
		width: 48,
		height: 36,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 16,
		backgroundColor: "#F3EEFF",
	},
	timeStepText: {
		color: "#5B2FC0",
		fontFamily: "Nunito_700Bold",
		fontSize: 20,
		lineHeight: 24,
	},
	timeValue: {
		width: 64,
		height: 48,
		textAlign: "center",
		textAlignVertical: "center",
		color: "#17132A",
		backgroundColor: "#F9F6FF",
		borderRadius: 14,
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 21,
	},
	periodTray: {
		width: "100%",
		flexDirection: "row",
		padding: 4,
		marginTop: 18,
		backgroundColor: "#F3EEFF",
		borderRadius: 18,
	},
	periodOption: {
		flex: 1,
		height: 40,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 14,
	},
	periodOptionSelected: { backgroundColor: "#B83218" },
	periodText: {
		color: "#17132A",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
	},
	periodTextSelected: { color: "#FFFFFF" },
	timeDone: {
		width: "100%",
		height: 46,
		alignItems: "center",
		justifyContent: "center",
		marginTop: 14,
		backgroundColor: "#F3EEFF",
		borderRadius: 16,
	},
	subtaskEntry: { flexDirection: "row", alignItems: "center", gap: 8 },
	subtaskInput: { flex: 1, minWidth: 0 },
	subtaskAddButton: {
		height: 48,
		minWidth: 64,
		paddingHorizontal: 12,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#B83218",
		borderRadius: 18,
	},
	subtaskAddText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_700Bold",
		fontSize: 14,
	},
	subtaskList: {
		marginTop: 8,
		overflow: "hidden",
		backgroundColor: "#FFFFFF",
		borderWidth: 1,
		borderColor: "#D1C3F2",
		borderRadius: 16,
	},
	subtaskItem: {
		minHeight: 44,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 10,
		paddingHorizontal: 12,
		borderBottomWidth: 1,
		borderBottomColor: "#EEEAF6",
	},
	subtaskItemText: {
		flex: 1,
		color: "#17132A",
		fontFamily: "Nunito_400Regular",
		fontSize: 14,
	},
	subtaskRemoveButton: {
		width: 28,
		height: 28,
		alignItems: "center",
		justifyContent: "center",
		borderRadius: 14,
		backgroundColor: "#FCE9EC",
	},
	subtaskRemoveText: {
		color: "#B3133C",
		fontFamily: "Nunito_700Bold",
		fontSize: 19,
		lineHeight: 23,
	},
	help: {
		color: "#5C5572",
		fontFamily: "Nunito_400Regular",
		fontSize: 12,
		lineHeight: 18,
		marginTop: 13,
	},
	error: {
		color: "#B3133C",
		fontFamily: "Nunito_600SemiBold",
		fontSize: 13,
		marginTop: 8,
	},
	saveButton: {
		height: 54,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: "#B83218",
		borderRadius: 28,
		borderBottomWidth: 4,
		borderBottomColor: "#2E1868",
		marginTop: 20,
	},
	saveText: {
		color: "#FFFFFF",
		fontFamily: "Nunito_800ExtraBold",
		fontSize: 16,
	},
});
