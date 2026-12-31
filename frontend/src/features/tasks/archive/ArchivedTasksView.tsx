import { useRouter, type Href } from "expo-router";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import TaskPageHeader from "../components/TaskPageHeader";
import { useTaskStore } from "../store/TaskStoreProvider";
import { formatTaskDate } from "../taskUtils";

export default function ArchivedTasksView() {
  const router = useRouter();
  const { tasks, restoreTask } = useTaskStore();
  const archived = tasks.filter((task) => task.archived_at && task.parent_task_id === null);

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.page}>
          <View style={styles.stickyHeader}><TaskPageHeader title="Archived tasks" /></View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.list}>
            {archived.length ? archived.map((task, index) => (
              <View key={task.id} style={[styles.row, index === archived.length - 1 && styles.lastRow]}>
                <View style={styles.copy}>
                  <Text style={styles.name}>{task.title}</Text>
                  <Text style={styles.date}>Archived {formatTaskDate(task.archived_at)}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => { restoreTask(task.id); router.replace("/tasks" as Href); }}
                  style={styles.restore}
                >
                  <Text style={styles.restoreText}>Restore</Text>
                </Pressable>
              </View>
            )) : <Text style={styles.empty}>No archived tasks.</Text>}
          </View>
          <Text style={styles.note}>Archived tasks are kept until you restore them.</Text>
          </ScrollView>
        </View>
      </SafeAreaView>
    </MainBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1 },
  stickyHeader: { paddingHorizontal: 20, paddingTop: 14 },
  content: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 20 },
  list: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderRadius: 23 },
  row: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#E7E1F1" },
  lastRow: { borderBottomWidth: 0 },
  copy: { flex: 1 },
  name: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15, lineHeight: 21 },
  date: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, marginTop: 2 },
  restore: { minWidth: 72, height: 44, paddingHorizontal: 11, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 24 },
  restoreText: { color: "#B83218", fontFamily: "Nunito_400Regular", fontSize: 14 },
  note: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, marginTop: 16 },
  empty: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 14, padding: 20 },
});
