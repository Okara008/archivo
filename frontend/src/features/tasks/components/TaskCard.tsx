import { Link } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { TaskCategory, TaskPriority, TaskRecord } from "../store/TaskStoreProvider";
import { formatTaskDateTime, isOverdue, taskCategoryName } from "../taskUtils";

const priorityColors: Record<TaskPriority, { backgroundColor: string; color: string }> = {
  high: { backgroundColor: "#FCE3E8", color: "#B3133C" },
  medium: { backgroundColor: "#EEEAF7", color: "#5630AF" },
  low: { backgroundColor: "#DDF3E9", color: "#176B4B" },
};

export default function TaskCard({
  task,
  categories,
  onToggle,
}: {
  task: TaskRecord;
  categories: TaskCategory[];
  onToggle?: () => void;
}) {
  const overdue = isOverdue(task);
  const priorityStyle = priorityColors[task.priority];
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.status === "completed" }}
        onPress={onToggle}
        style={[styles.check, task.status === "completed" && styles.checkDone]}
      >
        {task.status === "completed" ? <Text style={styles.checkMark}>✓</Text> : null}
      </Pressable>
      <Link href={{ pathname: "/tasks/[taskId]", params: { taskId: String(task.id) } }} asChild>
        <Pressable style={styles.copy}>
          <Text numberOfLines={1} style={[styles.taskTitle, task.status === "completed" && styles.taskDone]}>{task.title}</Text>
          <Text numberOfLines={1} style={[styles.meta, overdue && styles.overdue]}>
            {overdue ? "Overdue · " : `${taskCategoryName(task, categories)} · `}{formatTaskDateTime(task.deadline_at)}
          </Text>
        </Pressable>
      </Link>
      <View style={[styles.priority, { backgroundColor: priorityStyle.backgroundColor }]}>
        <Text style={[styles.priorityText, { color: priorityStyle.color }]}>{task.priority[0].toUpperCase() + task.priority.slice(1)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 74, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 14, paddingVertical: 12, backgroundColor: "#FFFFFF", borderBottomWidth: 1, borderBottomColor: "#E7E1F1" },
  check: { width: 22, height: 22, borderRadius: 12, borderWidth: 2, borderColor: "#B9B1CB", alignItems: "center", justifyContent: "center" },
  checkDone: { backgroundColor: "#B83218", borderColor: "#B83218" },
  checkMark: { color: "#FFFFFF", fontFamily: "Nunito_700Bold", fontSize: 13, lineHeight: 16 },
  copy: { flex: 1, minWidth: 0 },
  taskTitle: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15, lineHeight: 21 },
  taskDone: { textDecorationLine: "line-through", color: "#5C5572" },
  meta: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, marginTop: 2 },
  overdue: { color: "#BA1640" },
  priority: { minWidth: 54, alignItems: "center", justifyContent: "center", paddingHorizontal: 9, paddingVertical: 6, borderRadius: 9 },
  priorityText: { fontFamily: "Nunito_600SemiBold", fontSize: 12, lineHeight: 16 },
});
