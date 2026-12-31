import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "@/features/dashboard/components/DashboardTabBar";
import TaskCard from "../components/TaskCard";
import TaskSectionTabs from "../components/TaskSectionTabs";
import type { TaskStatusFilter } from "./useTasksViewModel";
import { useTasksViewModel } from "./useTasksViewModel";

const statusOptions: { key: TaskStatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "todo", label: "Pending" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Completed" },
];

export default function TasksView() {
  const params = useLocalSearchParams<{ status?: string; priority?: string; category?: string }>();
  const initialStatus = statusOptions.some((item) => item.key === params.status)
    ? (params.status as TaskStatusFilter)
    : "all";
  const [status, setStatus] = useState<TaskStatusFilter>(initialStatus);
  const [search, setSearch] = useState("");
  const { tasks, categories, setTaskStatus, bannerMessage } = useTasksViewModel({
    search,
    status,
              priority: params.priority,
    categoryId: params.category,
  });

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.page}>
          <View style={styles.stickyHeader}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>Tasks</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Add task" onPress={() => router.push("/tasks/new")} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
                <Text style={styles.addText}>+</Text>
              </Pressable>
            </View>
            {bannerMessage ? <View style={styles.motivationRow}>
              <Image source={require("../../../../assets/logo/mascot.svg")} style={styles.mascot} contentFit="contain" accessibilityLabel="Archievo mascot" />
              <View style={styles.callout}><Text style={styles.calloutText}>{bannerMessage}</Text></View>
            </View> : null}
          </View>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search tasks"
              placeholderTextColor="#77747F"
              accessibilityLabel="Search tasks"
              style={styles.search}
            />
            <TaskSectionTabs active="list" />
            <View style={styles.statusTray}>
              {statusOptions.map((option) => (
                <Pressable key={option.key} onPress={() => setStatus(option.key)} style={[styles.statusOption, status === option.key && styles.statusActive]}>
                  <Text style={[styles.statusText, status === option.key && styles.statusActiveText]}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.taskList}>
              {tasks.length ? tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  categories={categories}
                  onToggle={() => setTaskStatus(task.id, task.status === "completed" ? "todo" : "completed")}
                />
              )) : <Text style={styles.emptyMessage}>No tasks match these filters.</Text>}
            </View>
          </ScrollView>
          <SafeAreaView
            edges={["bottom"]}
            style={styles.tabSafeArea}
          >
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
  scrollContent: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 88 },
  stickyHeader: { paddingHorizontal: 20, paddingTop: 10 },
  titleRow: { height: 46, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  title: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 27, lineHeight: 34 },
  motivationRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  mascot: { width: 64, height: 64 },
  callout: { flex: 1, minHeight: 70, justifyContent: "center", backgroundColor: "#FFF3C6", borderColor: "#F4C52A", borderWidth: 2, borderRadius: 28, paddingHorizontal: 16, paddingVertical: 10 },
  calloutText: { color: "#48340B", fontFamily: "Nunito_600SemiBold", fontSize: 15, lineHeight: 21 },
  search: { height: 44, paddingHorizontal: 16, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 24, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14, marginBottom: 14 },
  statusTray: { flexDirection: "row", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#FFFFFF", borderRadius: 22, padding: 3, marginTop: 6, marginBottom: 14 },
  statusOption: { flex: 1, minHeight: 38, alignItems: "center", justifyContent: "center", borderRadius: 17, paddingHorizontal: 3 },
  statusActive: { backgroundColor: "#B83218" },
  statusText: { color: "#17132A", fontFamily: "Nunito_600SemiBold", fontSize: 11, textAlign: "center" },
  statusActiveText: { color: "#FFFFFF" },
  taskList: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderRadius: 23, marginTop: 2 },
  emptyMessage: { color: "#5C5572", textAlign: "center", padding: 24, fontFamily: "Nunito_400Regular", fontSize: 14 },
  addButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center", backgroundColor: "#B83218", borderRadius: 17 },
  addText: { color: "#FFFFFF", fontFamily: "Nunito_400Regular", fontSize: 34, lineHeight: 40, marginTop: -3 },
  tabSafeArea: { backgroundColor: "#FFFFFF" },
  pressed: { opacity: 0.82 },
});
