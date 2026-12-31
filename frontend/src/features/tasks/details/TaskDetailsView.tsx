import { useLocalSearchParams, useRouter, Link, type Href } from "expo-router";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import currentUser from "@/lib/mock/currentUser.json";
import TaskPageHeader from "../components/TaskPageHeader";
import { useTaskStore } from "../store/TaskStoreProvider";
import { formatTaskDateTime, taskCategoryName, taskStatusLabel } from "../taskUtils";

export default function TaskDetailsView() {
  const { taskId } = useLocalSearchParams<{ taskId: string }>();
  const router = useRouter();
  const store = useTaskStore();
  const task = store.tasks.find((item) => String(item.id) === taskId);
  const subtasks = task ? store.tasks.filter((item) => item.parent_task_id === task.id) : [];

  if (!task) {
    return <MainBackground><View style={styles.missing}><Text style={styles.title}>Task not found</Text></View></MainBackground>;
  }

  const completedSubtasks = subtasks.filter((item) => item.status === "completed").length;

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.page}>
          <View style={styles.stickyHeader}>
            <TaskPageHeader
              title="Task details"
              right={(
                <Link href={{ pathname: "/tasks/edit/[taskId]", params: { taskId: String(task.id) } }} asChild>
                  <Pressable style={styles.editButton}><Text style={styles.editText}>Edit</Text></Pressable>
                </Link>
              )}
            />
          </View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.taskTitle}>{task.title}</Text>
            {task.description ? <Text style={styles.description}>{task.description}</Text> : null}
            <View style={styles.infoCard}>
              <InfoRow label="Category" value={taskCategoryName(task, store.categories)} />
              <InfoRow label="Priority" value={task.priority[0].toUpperCase() + task.priority.slice(1)} />
              <InfoRow label="Status" value={taskStatusLabel(task.status)} />
              <InfoRow label="Deadline" value={formatTaskDateTime(task.deadline_at)} />
              <InfoRow label="Repeat" value={task.recurrence_id ? "Weekly" : "Does not repeat"} />
              <InfoRow label="Reminder" value={reminderLabel(task.id)} last />
            </View>

            {subtasks.length ? (
              <>
                <Text style={styles.subtaskHeading}>Subtasks · {completedSubtasks} / {subtasks.length}</Text>
                <View style={styles.subtaskCard}>
                  {subtasks.map((subtask, index) => (
                    <View key={subtask.id} style={[styles.subtaskRow, index === subtasks.length - 1 && styles.lastRow]}>
                      <View style={[styles.check, subtask.status === "completed" && styles.checkDone]}>
                        {subtask.status === "completed" ? <Text style={styles.checkMark}>✓</Text> : null}
                      </View>
                      <Text style={styles.subtaskName}>{subtask.title}</Text>
                    </View>
                  ))}
                </View>
              </>
            ) : null}
          </ScrollView>
          <View style={styles.actions}>
            <Pressable style={styles.completeButton} onPress={() => store.setTaskStatus(task.id, task.status === "completed" ? "todo" : "completed")}>
              <Text style={styles.completeText}>{task.status === "completed" ? "Mark as Pending" : "Mark as Complete"}</Text>
            </Pressable>
            <View style={styles.secondaryActions}>
              <Pressable style={styles.secondaryButton} onPress={() => { store.archiveTask(task.id); router.replace("/tasks" as Href); }}>
                <Text style={styles.archiveText}>Archive</Text>
              </Pressable>
              <Pressable style={styles.secondaryButton} onPress={() => { store.deleteTask(task.id); router.replace("/tasks" as Href); }}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </MainBackground>
  );
}

function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return <View style={[styles.infoRow, last && styles.lastRow]}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value}</Text></View>;
}

function reminderLabel(taskId: number) {
  const minutes = currentUser.task_reminders.find((item) => item.task_id === taskId)?.minutes_before;
  if (minutes === undefined) return "None";
  if (minutes === 60) return "1 hour before";
  if (minutes === 1440) return "1 day before";
  return `${minutes} minutes before`;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1 },
  stickyHeader: { paddingHorizontal: 20, paddingTop: 8 },
  content: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 18 },
  title: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 24 },
  taskTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 25, lineHeight: 33, marginTop: 3 },
  description: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 14, lineHeight: 21, marginTop: 12, marginBottom: 16 },
  infoCard: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderRadius: 23 },
  infoRow: { minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: "#E7E1F1" },
  lastRow: { borderBottomWidth: 0 },
  infoLabel: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14 },
  infoValue: { color: "#17132A", fontFamily: "Nunito_600SemiBold", fontSize: 13, textAlign: "right", flexShrink: 1 },
  subtaskHeading: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 15, marginTop: 18, marginBottom: 9 },
  subtaskCard: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderRadius: 23 },
  subtaskRow: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: "#E7E1F1" },
  check: { width: 22, height: 22, borderRadius: 12, borderWidth: 2, borderColor: "#B9B1CB", alignItems: "center", justifyContent: "center" },
  checkDone: { backgroundColor: "#B83218", borderColor: "#B83218" },
  checkMark: { color: "#FFFFFF", fontFamily: "Nunito_700Bold", fontSize: 13 },
  subtaskName: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14 },
  actions: { paddingHorizontal: 20, paddingBottom: 10, gap: 9 },
  completeButton: { height: 54, alignItems: "center", justifyContent: "center", backgroundColor: "#B83218", borderRadius: 28, borderBottomWidth: 4, borderBottomColor: "#2E1868" },
  completeText: { color: "#FFFFFF", fontFamily: "Nunito_800ExtraBold", fontSize: 16 },
  secondaryActions: { flexDirection: "row", gap: 9 },
  secondaryButton: { flex: 1, height: 46, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 24 },
  archiveText: { color: "#B83218", fontFamily: "Nunito_400Regular", fontSize: 14 },
  deleteText: { color: "#B3133C", fontFamily: "Nunito_400Regular", fontSize: 14 },
  editButton: { minWidth: 58, height: 42, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 24 },
  editText: { color: "#B83218", fontFamily: "Nunito_400Regular", fontSize: 14 },
  missing: { flex: 1, alignItems: "center", justifyContent: "center" },
});
