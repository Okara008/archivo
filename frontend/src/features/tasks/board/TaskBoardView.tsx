import { ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "@/features/dashboard/components/DashboardTabBar";
import TaskCard from "../components/TaskCard";
import TaskSectionTabs from "../components/TaskSectionTabs";
import { useTaskStore } from "../store/TaskStoreProvider";
import { rootTasks } from "../taskUtils";

const columns = [
  { status: "todo", title: "Pending" },
  { status: "in_progress", title: "In progress" },
  { status: "completed", title: "Completed" },
] as const;

export default function TaskBoardView() {
  const { tasks, categories, setTaskStatus } = useTaskStore();
  const activeTasks = rootTasks(tasks).filter((task) => task.archived_at === null);

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.page}>
          <View style={styles.stickyHeader}><Text style={styles.title}>Tasks</Text></View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <TaskSectionTabs active="board" />
            {columns.map((column) => {
              const columnTasks = activeTasks.filter((task) => task.status === column.status);
              return (
                <View key={column.status} style={styles.column}>
                  <Text style={styles.heading}>{column.title} · {columnTasks.length}</Text>
                  <View style={styles.cards}>
                    {columnTasks.length ? columnTasks.map((task) => (
                      <TaskCard key={task.id} task={task} categories={categories} onToggle={() => setTaskStatus(task.id, task.status === "completed" ? "todo" : "completed")} />
                    )) : <Text style={styles.empty}>No tasks</Text>}
                  </View>
                </View>
              );
            })}
            <Text style={styles.hint}>Open a task card to view its details and update its status.</Text>
          </ScrollView>
          <SafeAreaView edges={["bottom"]} style={styles.tabSafeArea}>
            <DashboardTabBar active="tasks" />
          </SafeAreaView>
        </View>
      </SafeAreaView>
    </MainBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 20 },
  stickyHeader: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
  title: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 27, lineHeight: 34 },
  column: { marginTop: 20 },
  heading: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 15, lineHeight: 22, marginBottom: 10 },
  cards: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderRadius: 23 },
  empty: { padding: 18, color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 13 },
  hint: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, marginTop: 18 },
  tabSafeArea: { backgroundColor: "#FFFFFF" },
});
