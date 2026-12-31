import { useMemo, useState } from "react";
import { router, useLocalSearchParams, type Href } from "expo-router";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import HabitPageHeader from "../components/HabitPageHeader";
import { useHabitStore } from "../store/HabitStoreProvider";
import { HABIT_DAY_KEYS, HABIT_TODAY, dateKey, habitFrequencyLabel, isScheduled, parseDate } from "../list/useHabitsViewModel";

const orange = "#A74700";
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function HabitHistoryView() {
  const { habitId: rawId } = useLocalSearchParams<{ habitId: string }>();
  const id = Number(rawId);
  const { habits, logs, toggleCheckIn, deleteHabit } = useHabitStore();
  const habit = habits.find((item) => item.id === id);
  const [viewMonth, setViewMonth] = useState(() => { const today = parseDate(HABIT_TODAY); return new Date(today.getFullYear(), today.getMonth(), 1); });
  const monthDays = useMemo(() => {
    const firstDay = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1).getDay();
    const count = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
    return [...Array(firstDay).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)];
  }, [viewMonth]);
  if (!habit) return <MainBackground><SafeAreaView style={styles.safeArea}><Text style={styles.notFound}>Habit not found.</Text></SafeAreaView></MainBackground>;

  const currentMonth = viewMonth.getFullYear() === parseDate(HABIT_TODAY).getFullYear() && viewMonth.getMonth() === parseDate(HABIT_TODAY).getMonth();
  const monthLogs = logs.filter((log) => log.habit_id === habit.id && log.status === "completed");
  const monthDue = Array.from({ length: currentMonth ? parseDate(HABIT_TODAY).getDate() : new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate() }, (_, index) => index + 1).filter((day) => isScheduled(habit, new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day))).length;
  const monthCompleted = monthLogs.filter((log) => {
    const date = parseDate(log.scheduled_date);
    return date.getFullYear() === viewMonth.getFullYear() && date.getMonth() === viewMonth.getMonth();
  }).length;
  const completion = monthDue ? Math.round(monthCompleted / monthDue * 100) : 0;
  let streak = 0;
  const cursor = parseDate(HABIT_TODAY);
  while (true) {
    if (isScheduled(habit, cursor) && monthLogs.some((log) => log.scheduled_date === dateKey(cursor))) streak++;
    else if (isScheduled(habit, cursor)) break;
    cursor.setDate(cursor.getDate() - 1);
    if (streak > 370) break;
  }
  const target = habit.target_value && habit.target_unit ? `Target ${habit.target_value} ${habit.target_unit}` : "No target";
  const moveMonth = (amount: number) => setViewMonth((date) => new Date(date.getFullYear(), date.getMonth() + amount, 1));
  const handleDelete = () => { deleteHabit(habit.id); router.replace("/habits" as Href); };

  return <MainBackground>
    <StatusBar barStyle="dark-content" />
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.page}>
        <View style={styles.header}><HabitPageHeader title={habit.name} right={<Pressable onPress={() => router.push({ pathname: "/habits/[habitId]/edit", params: { habitId: String(habit.id) } })} style={styles.editButton}><Text style={styles.editText}>Edit</Text></Pressable>} /></View>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.meta}>{habitFrequencyLabel(habit)} · {target} · Reminder {habit.reminder_time ? (() => { const [hour = "8", minute = "00"] = habit.reminder_time!.split(":"); const h = Number(hour); return `${h % 12 || 12}:${minute} ${h >= 12 ? "PM" : "AM"}`; })() : "8:00 AM"}</Text>
          <View style={styles.statsRow}><View style={styles.statCard}><Text style={styles.statValue}>{completion}%</Text><Text style={styles.statLabel}>Completion</Text></View><View style={styles.statCard}><Text style={styles.statValue}>{streak}</Text><Text style={styles.statLabel}>Day streak</Text></View></View>
          <View style={styles.calendarCard}>
            <View style={styles.monthHeader}><Pressable accessibilityLabel="Previous month" onPress={() => moveMonth(-1)} style={styles.arrowButton}><Text style={styles.arrow}>‹</Text></Pressable><Text style={styles.monthTitle}>{monthNames[viewMonth.getMonth()]} {viewMonth.getFullYear()}</Text><Pressable accessibilityLabel="Next month" onPress={() => moveMonth(1)} style={styles.arrowButton}><Text style={styles.arrow}>›</Text></Pressable></View>
            <View style={styles.calendarGrid}>{monthDays.map((day, index) => {
              if (!day) return <View key={`blank-${index}`} style={styles.dayCell} />;
              const key = dateKey(new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day));
              const completed = monthLogs.some((log) => log.scheduled_date === key);
              const future = currentMonth && key > HABIT_TODAY;
              const isMissed = !completed && isScheduled(habit, new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day)) && key < HABIT_TODAY;
              return <View key={key} style={[styles.dayCell, completed ? styles.completedDay : future ? styles.futureDay : isMissed ? styles.missedDay : styles.pastDay]}><Text style={[styles.dayNumber, completed && styles.completedNumber]}>{day}</Text></View>;
            })}</View>
          </View>
          <Text style={styles.hint}>Filled days are completed. Use the arrows to see earlier records.</Text>
        </ScrollView>
        <View style={styles.footer}><Pressable onPress={() => toggleCheckIn(habit.id, HABIT_TODAY)} style={styles.primary}><Text style={styles.primaryText}>{logs.some((log) => log.habit_id === habit.id && log.scheduled_date === HABIT_TODAY && log.status === "completed") ? "Undo today’s check-in" : "Check in for today"}</Text></Pressable><Pressable onPress={handleDelete} style={styles.secondary}><Text style={styles.secondaryText}>Delete habit</Text></Pressable></View>
      </View>
    </SafeAreaView>
  </MainBackground>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, page: { flex: 1 }, header: { paddingHorizontal: 20, paddingTop: 7 }, scroll: { flex: 1 }, content: { paddingHorizontal: 20, paddingBottom: 20 },
  editButton: { minWidth: 48, minHeight: 44, paddingHorizontal: 12, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D2CBE3", borderRadius: 22 }, editText: { color: orange, fontFamily: "Nunito_400Regular", fontSize: 14 }, meta: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 13, marginTop: 1, marginBottom: 16 },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 16 }, statCard: { flex: 1, minHeight: 78, padding: 14, backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 22, justifyContent: "center" }, statValue: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 24, lineHeight: 28 }, statLabel: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 13, marginTop: 4 },
  calendarCard: { backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 23, padding: 10 }, monthHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }, arrowButton: { width: 34, height: 32, alignItems: "center", justifyContent: "center" }, arrow: { color: "#17132A", fontSize: 31, lineHeight: 32 }, monthTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 16 }, calendarGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-start", gap: 4 }, dayCell: { width: "13%", aspectRatio: 1, borderRadius: 10, alignItems: "center", justifyContent: "center" }, completedDay: { backgroundColor: orange }, futureDay: { backgroundColor: "#FFE6CD" }, missedDay: { backgroundColor: "#FCE3E8" }, pastDay: { backgroundColor: "#F4F1F9" }, dayNumber: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 13 }, completedNumber: { color: "#FFFFFF" }, hint: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, marginTop: 13 }, footer: { paddingHorizontal: 20, paddingTop: 6, paddingBottom: 4, gap: 7 }, primary: { height: 54, backgroundColor: orange, borderRadius: 30, borderBottomWidth: 4, borderBottomColor: "#32146B", alignItems: "center", justifyContent: "center" }, primaryText: { color: "#FFFFFF", fontFamily: "Nunito_800ExtraBold", fontSize: 16 }, secondary: { height: 48, backgroundColor: "#FFFFFF", borderRadius: 28, borderBottomWidth: 4, borderBottomColor: "#32146B", alignItems: "center", justifyContent: "center" }, secondaryText: { color: orange, fontFamily: "Nunito_700Bold", fontSize: 16 }, notFound: { padding: 24, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 18 },
});
