import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import CalendarPageHeader from "../components/CalendarPageHeader";
import { useTaskStore } from "@/features/tasks/store/TaskStoreProvider";
import { useGoalStore } from "@/features/goals/store/GoalStoreProvider";
import CalendarDateTimeFields, { formatCalendarDate, formatCalendarTime } from "../components/CalendarDateTimeFields";
import { useCalendarStore } from "../store/CalendarStoreProvider";

const blue = "#1F5FBF";
type ItemKind = "task" | "event" | "milestone" | "goal";
function shiftDate(date: string, amount: number) { const [year, month, day] = date.split("-").map(Number); const value = new Date(year, month - 1, day + amount); return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`; }
function combineDateTime(date: string, time: string) { return `${date}T${time.slice(0, 8)}+01:00`; }

export default function CalendarRescheduleView() {
  const params = useLocalSearchParams<{ kind?: string; itemId?: string }>();
  const kind = params.kind as ItemKind | undefined;
  const id = Number(params.itemId);
  const taskStore = useTaskStore(); const goalStore = useGoalStore(); const calendarStore = useCalendarStore();
  const task = taskStore.tasks.find((item) => kind === "task" && item.id === id);
  const event = calendarStore.events.find((item) => kind === "event" && item.id === id);
  const milestone = goalStore.milestones.find((item) => kind === "milestone" && item.id === id);
  const goal = goalStore.goals.find((item) => kind === "goal" && item.id === id);
  const item = task ?? event ?? milestone ?? goal;
  const originalDate = task?.deadline_at?.slice(0, 10) ?? event?.start_date ?? milestone?.deadline_at?.slice(0, 10) ?? goal?.deadline_at?.slice(0, 10) ?? "2026-12-16";
  const originalTime = task?.deadline_at?.slice(11, 19) ?? event?.start_time ?? milestone?.deadline_at?.slice(11, 19) ?? goal?.deadline_at?.slice(11, 19) ?? "18:00:00";
  const [date, setDate] = useState(() => shiftDate(originalDate, 2));
  const [time, setTime] = useState(originalTime);
  const typeLabel = kind === "event" ? "Event" : kind === "milestone" ? "Milestone" : kind === "goal" ? "Goal" : "Task";
  const currentWhen = `${formatCalendarDate(originalDate)}${originalTime ? `, ${formatCalendarTime(originalTime)}` : ""}`;

  const move = () => {
    if (task) taskStore.updateTask(task.id, { title: task.title, description: task.description, category_id: task.category_id, status: task.status, priority: task.priority, deadline_at: combineDateTime(date, time), parent_task_id: task.parent_task_id, goal_id: task.goal_id, milestone_id: task.milestone_id });
    else if (event) calendarStore.updateEvent(event.id, { title: event.title, description: event.description, start_date: date, start_time: time, repeat_unit: event.repeat_unit, interval_count: event.interval_count, days_of_week: event.days_of_week });
    else if (milestone) goalStore.updateMilestone(milestone.id, { title: milestone.title, deadline_at: combineDateTime(date, time) });
    else if (goal) goalStore.updateGoal(goal.id, { category_id: goal.category_id, title: goal.title, description: goal.description, term: goal.term, priority: goal.priority, deadline_at: combineDateTime(date, time) });
    if (item) router.back();
  };

  if (!item) return <MainBackground><SafeAreaView style={styles.safeArea}><Text style={styles.notFound}>Calendar item not found.</Text></SafeAreaView></MainBackground>;
  return <MainBackground><StatusBar barStyle="dark-content" /><SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
    <View style={styles.page}><View style={styles.header}><CalendarPageHeader title="Reschedule" /></View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.itemCard}><Text style={styles.itemTitle}>{item.title}</Text><Text style={styles.itemMeta}>{typeLabel} · currently {currentWhen}</Text></View>
        <View style={styles.fields}><CalendarDateTimeFields date={date} time={time} onDateChange={setDate} onTimeChange={setTime} dateLabel="New date" timeLabel="New time" /></View>
        <Text style={styles.hint}>{kind === "task" ? "Moving a task changes its deadline." : kind === "event" ? "Moving an event changes its scheduled date and time." : "Moving this deadline updates it wherever it appears."}</Text>
      </ScrollView>
      <View style={styles.footer}><Pressable onPress={move} style={styles.primary}><Text style={styles.primaryText}>Move</Text></Pressable></View>
    </View>
  </SafeAreaView></MainBackground>;
}

const styles = StyleSheet.create({ safeArea: { flex: 1 }, page: { flex: 1 }, header: { paddingHorizontal: 20, paddingTop: 7 }, scroll: { flex: 1 }, content: { paddingHorizontal: 20, paddingBottom: 20 }, itemCard: { backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 23, paddingHorizontal: 15, paddingVertical: 14, marginBottom: 17 }, itemTitle: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15 }, itemMeta: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 13, marginTop: 3 }, fields: { gap: 16 }, hint: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 19, marginTop: 16 }, footer: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 5 }, primary: { height: 56, alignItems: "center", justifyContent: "center", borderRadius: 30, borderBottomWidth: 4, borderBottomColor: "#32146B", backgroundColor: blue }, primaryText: { color: "#FFFFFF", fontFamily: "Nunito_800ExtraBold", fontSize: 17 }, notFound: { padding: 24, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 18 } });
