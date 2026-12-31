import { useState } from "react";
import { router, type Href } from "expo-router";
import { Image } from "expo-image";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "@/features/dashboard/components/DashboardTabBar";
import { useGoalsViewModel, type GoalFilter } from "./useGoalsViewModel";

const filters: { key: GoalFilter; label: string }[] = [
  { key: "active", label: "Active" },
  { key: "completed", label: "Completed" },
  { key: "archived", label: "Archived" },
];

function ProgressBar({ value }: { value: number }) {
  return <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${value}%` }]} /></View>;
}

export default function GoalsView() {
  const [filter, setFilter] = useState<GoalFilter>("active");
  const { goals, bannerMessage } = useGoalsViewModel(filter);

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.page}>
          <View style={styles.stickyHeader}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>Goals</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Add goal" onPress={() => router.push("/goals/new")} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
                <Text style={styles.addText}>+</Text>
              </Pressable>
            </View>
            {bannerMessage ? <View style={styles.motivationRow}>
              <Image source={require("../../../../assets/logo/mascot.svg")} style={styles.mascot} contentFit="contain" accessibilityLabel="Archievo mascot" />
              <View style={styles.callout}><Text style={styles.calloutText}>{bannerMessage}</Text></View>
            </View> : null}
          </View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.filterTray}>
              {filters.map((item) => (
                <Pressable key={item.key} onPress={() => setFilter(item.key)} style={[styles.filterOption, filter === item.key && styles.filterSelected]}>
                  <Text style={[styles.filterText, filter === item.key && styles.filterTextSelected]}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
            {goals.length ? goals.map((goal) => (
              <Pressable key={goal.id} accessibilityRole="button" onPress={() => router.push({ pathname: "/goals/[goalId]" as Href, params: { goalId: String(goal.id) } } as Href)} style={styles.goalCard}>
                <View style={styles.goalMetaRow}>
                  <Text style={styles.goalMeta}>◎  {goal.term === "short" ? "Short term" : "Long term"} · {goal.categoryName}</Text>
                  <View style={[styles.priorityBadge, goal.priority === "high" ? styles.priorityHigh : goal.priority === "medium" ? styles.priorityMedium : styles.priorityLow]}>
                    <Text style={[styles.priorityText, goal.priority === "high" ? styles.priorityHighText : goal.priority === "medium" ? styles.priorityMediumText : styles.priorityLowText]}>{goal.priority[0].toUpperCase() + goal.priority.slice(1)}</Text>
                  </View>
                </View>
                <Text numberOfLines={2} style={styles.goalTitle}>{goal.title}</Text>
                <ProgressBar value={goal.progress} />
                <View style={styles.progressInfo}>
                  <Text style={styles.progressCopy}>{goal.completedMilestones} / {goal.totalMilestones} milestones</Text>
                  <Text style={styles.progressPercent}>{goal.progress}%</Text>
                </View>
                <Text style={styles.deadline}>{goal.deadlineLabel === "No deadline" ? "No deadline" : `Due ${goal.deadlineLabel}`}</Text>
              </Pressable>
            )) : <Text style={styles.emptyText}>No {filter} goals. Add a goal to get started.</Text>}
            {filter === "active" && goals.length ? <Text style={styles.archiveHint}>Archived goals can be restored from the Archived tab.</Text> : null}
          </ScrollView>
          <SafeAreaView
            edges={["bottom"]}
            style={styles.tabSafeArea}
          >
            <DashboardTabBar active="goals" />
          </SafeAreaView>
        </View>
      </SafeAreaView>
    </MainBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1 },
  stickyHeader: { paddingHorizontal: 20, paddingTop: 10 },
  titleRow: { height: 46, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  motivationRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  callout: { flex: 1, minHeight: 70, justifyContent: "center", backgroundColor: "#FFF3C6", borderColor: "#F4C52A", borderWidth: 2, borderRadius: 28, paddingHorizontal: 16, paddingVertical: 10 },
  calloutText: { color: "#48340B", fontFamily: "Nunito_600SemiBold", fontSize: 15, lineHeight: 21 },
  title: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 27, lineHeight: 34 },
  mascot: { width: 64, height: 64 },
  content: { paddingHorizontal: 20, paddingTop: 0, paddingBottom: 88 },
  filterTray: { flexDirection: "row", backgroundColor: "#FFFFFF", borderRadius: 21, padding: 4, marginTop: 4, marginBottom: 14 },
  filterOption: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 15 },
  filterSelected: { backgroundColor: "#0D746B" },
  filterText: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 13 },
  filterTextSelected: { color: "#FFFFFF", fontFamily: "Nunito_600SemiBold" },
  goalCard: { padding: 16, marginBottom: 14, backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 24 },
  goalMetaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 9 },
  goalMeta: { flex: 1, color: "#0D746B", fontFamily: "Nunito_400Regular", fontSize: 13 },
  priorityBadge: { minWidth: 54, alignItems: "center", paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  priorityHigh: { backgroundColor: "#FCE3E8" },
  priorityMedium: { backgroundColor: "#EEEAF7" },
  priorityLow: { backgroundColor: "#DDF3E9" },
  priorityText: { fontFamily: "Nunito_400Regular", fontSize: 12 },
  priorityHighText: { color: "#B3133C" },
  priorityMediumText: { color: "#5630AF" },
  priorityLowText: { color: "#176B4B" },
  goalTitle: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 16, lineHeight: 23, marginBottom: 10 },
  progressTrack: { height: 6, overflow: "hidden", backgroundColor: "#EEEAF6", borderRadius: 4 },
  progressFill: { height: "100%", backgroundColor: "#5630AF", borderRadius: 4 },
  progressInfo: { flexDirection: "row", justifyContent: "space-between", marginTop: 9 },
  progressCopy: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 13 },
  progressPercent: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 14 },
  deadline: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 13, marginTop: 10 },
  archiveHint: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, marginBottom: 14 },
  emptyText: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 14, textAlign: "center", padding: 24 },
  addButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center", backgroundColor: "#0D746B", borderRadius: 17 },
  addText: { color: "#FFFFFF", fontFamily: "Nunito_400Regular", fontSize: 34, lineHeight: 40, marginTop: -3 },
  pressed: { opacity: 0.82 },
  tabSafeArea: { backgroundColor: "#FFFFFF" },
});
