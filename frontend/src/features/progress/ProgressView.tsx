import { useState } from "react";
import { Image } from "expo-image";
import { Pressable, ScrollView, Share, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "@/features/dashboard/components/DashboardTabBar";
import { addProgressDays, displayProgressDate, displayRange, progressParseDate, progressRange, PROGRESS_TODAY, useProgressViewModel, type ProgressPeriod } from "./useProgressViewModel";

const brown = "#805500";
const periods: { key: ProgressPeriod; label: string }[] = [{ key: "daily", label: "Daily" }, { key: "weekly", label: "Weekly" }, { key: "monthly", label: "Monthly" }];

function MetricIcon({ name }: { name: "tasks" | "goals" | "milestones" | "archive" | "overdue" | "streak" }) {
  const common = { stroke: brown, strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    {name === "tasks" && <><Rect x={4} y={4} width={16} height={16} rx={2} {...common} /><Path d="m7.5 12 3 3 6-6" {...common} /></>}
    {name === "goals" && <><Circle cx={12} cy={12} r={8.5} {...common} /><Circle cx={12} cy={12} r={3.4} {...common} /></>}
    {name === "milestones" && <Path d="M6 21V4m1 1h11l-2.5 4L18 13H7" {...common} />}
    {name === "archive" && <><Path d="M4 7h16v13H4zM3 4h18v3H3zM9 11h6" {...common} /></>}
    {name === "overdue" && <><Circle cx={12} cy={12} r={9} {...common} /><Path d="M12 7v6m0 4h.01" {...common} /></>}
    {name === "streak" && <Path d="M12.5 2.8c.5 4.4 5.3 6 5.3 11.4A5.9 5.9 0 1 1 6 10c0 1.3.5 2.4 1.3 3.1.1-4 2-7.5 5.2-10.3Z" {...common} />}
  </Svg>;
}

export default function ProgressView() {
  const [period, setPeriod] = useState<ProgressPeriod>("weekly");
  const [anchor, setAnchor] = useState(PROGRESS_TODAY);
  const data = useProgressViewModel(period, anchor);
  const maxBar = Math.max(1, ...data.chart.map((bar) => bar.value));
  const range = progressRange(period, anchor);
  const move = (direction: number) => {
    if (period === "daily") setAnchor((value) => addProgressDays(value, direction));
    else if (period === "weekly") setAnchor((value) => addProgressDays(value, direction * 7));
    else { const date = progressParseDate(anchor); setAnchor(`${new Date(date.getFullYear(), date.getMonth() + direction, 1).getFullYear()}-${String(new Date(date.getFullYear(), date.getMonth() + direction, 1).getMonth() + 1).padStart(2, "0")}-16`); }
  };
  const exportReport = () => {
    void Share.share({ title: "Archievo progress report", message: `Archievo progress report\n${displayRange(period, anchor)}\nTasks completed: ${data.tasksDone}\nGoals completed: ${data.completedGoals}\nMilestones completed: ${data.completedMilestones}\nCurrent task streak: ${data.taskStreak} days` }, { dialogTitle: "Export progress report" });
  };
  const metricCards: { label: string; value: string; icon: "tasks" | "goals" | "milestones" | "archive" | "overdue" | "streak" }[] = [
    { label: "Tasks done", value: String(data.tasksDone), icon: "tasks" }, { label: "Goals done", value: String(data.completedGoals), icon: "goals" },
    { label: "Milestones", value: String(data.completedMilestones), icon: "milestones" }, { label: "Archived goals", value: String(data.archivedGoals), icon: "archive" },
    { label: "Overdue tasks", value: String(data.overdueTasks), icon: "overdue" }, { label: "Task streak", value: `${data.taskStreak} days`, icon: "streak" },
  ];
  return <MainBackground><StatusBar barStyle="dark-content" /><SafeAreaView style={styles.safeArea} edges={["top"]}>
    <View style={styles.page}>
      <View style={styles.header}><View style={styles.titleRow}><Text style={styles.title}>Progress</Text><Image source={require("../../../assets/logo/mascot.svg")} style={styles.mascot} contentFit="contain" accessibilityLabel="Archievo mascot" /></View>
        <View style={styles.periodTray}>{periods.map((item) => <Pressable key={item.key} onPress={() => setPeriod(item.key)} style={[styles.periodItem, period === item.key && styles.periodSelected]}><Text style={[styles.periodText, period === item.key && styles.periodSelectedText]}>{item.label}</Text></Pressable>)}</View>
        <View style={styles.rangeRow}><Pressable accessibilityLabel="Previous period" onPress={() => move(-1)} style={styles.arrowButton}><Text style={styles.arrow}>‹</Text></Pressable><Text style={styles.rangeText}>{displayRange(period, anchor)}</Text><Pressable accessibilityLabel="Next period" onPress={() => move(1)} style={styles.arrowButton}><Text style={styles.arrow}>›</Text></Pressable></View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.chartCard}><Text style={styles.chartTitle}>Tasks completed</Text><View style={styles.chartBars}>{data.chart.map((bar, index) => <View key={`${bar.label}-${index}`} style={styles.barColumn}><Text style={styles.barValue}>{bar.value}</Text><View style={styles.barTrack}><View style={[styles.bar, { height: bar.value ? Math.max(5, 112 * bar.value / maxBar) : 3 }]} /></View><Text style={styles.barLabel}>{bar.label}</Text></View>)}</View></View>
        <View style={styles.metrics}>{metricCards.map((metric) => <View key={metric.label} style={styles.metricCard}><View style={styles.metricLabelRow}><MetricIcon name={metric.icon} /><Text style={styles.metricLabel}>{metric.label}</Text></View><Text style={styles.metricValue}>{metric.value}</Text></View>)}</View>
        <Text style={styles.historyTitle}>History</Text><View style={styles.historyCard}>{data.history.map((item) => <Pressable key={item.start} onPress={() => { setPeriod("weekly"); setAnchor(item.start); }} style={styles.historyRow}><View style={styles.historyCopy}><Text style={styles.historyRange}>{displayProgressDate(item.start)} – {displayProgressDate(item.end)}</Text><Text style={styles.historyCount}>{item.count} {item.count === 1 ? "task" : "tasks"} completed</Text></View><Text style={styles.chevron}>›</Text></Pressable>)}</View>
        <Pressable onPress={exportReport} style={styles.exportButton}><Text style={styles.exportText}>Export progress report</Text></Pressable>
        <Text style={styles.rangeHelper}>Showing {displayProgressDate(range.start)} to {displayProgressDate(range.end)}.</Text>
      </ScrollView>
      <SafeAreaView edges={["bottom"]} style={styles.tabSafe}><DashboardTabBar active="more" activeColor={brown} /></SafeAreaView>
    </View>
  </SafeAreaView></MainBackground>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, page: { flex: 1 }, scroll: { flex: 1 }, header: { paddingHorizontal: 20, paddingTop: 7, paddingBottom: 10 }, titleRow: { height: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 9 }, title: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 27, lineHeight: 36 }, mascot: { width: 46, height: 46 }, periodTray: { height: 54, flexDirection: "row", alignItems: "center", backgroundColor: "#FFFFFF", padding: 4, borderRadius: 21 }, periodItem: { flex: 1, height: 44, alignItems: "center", justifyContent: "center", borderRadius: 12 }, periodSelected: { backgroundColor: brown }, periodText: { color: "#17132A", fontFamily: "Nunito_600SemiBold", fontSize: 14 }, periodSelectedText: { color: "#FFFFFF" }, rangeRow: { minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 8 }, arrowButton: { width: 34, height: 40, alignItems: "center", justifyContent: "center" }, arrow: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 33, lineHeight: 36 }, rangeText: { flex: 1, textAlign: "center", color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 16 }, content: { paddingHorizontal: 20, paddingTop: 5, paddingBottom: 20 },
  chartCard: { backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 24, paddingHorizontal: 12, paddingTop: 13, paddingBottom: 10 }, chartTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 14 }, chartBars: { height: 155, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around", paddingTop: 4 }, barColumn: { flex: 1, height: "100%", alignItems: "center", justifyContent: "flex-end" }, barValue: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 12, marginBottom: 4 }, barTrack: { height: 116, justifyContent: "flex-end", alignItems: "center" }, bar: { minWidth: 18, width: 18, backgroundColor: brown, borderRadius: 8 }, barLabel: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, marginTop: 7 },
  metrics: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 14 }, metricCard: { width: "48.5%", minHeight: 90, marginBottom: 10, padding: 14, backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 23 }, metricLabelRow: { flexDirection: "row", alignItems: "center", gap: 9 }, metricLabel: { flexShrink: 1, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 13 }, metricValue: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 25, marginTop: 9 }, historyTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 15, marginTop: 4, marginBottom: 9 }, historyCard: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 24 }, historyRow: { minHeight: 66, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: "#E8E3F1" }, historyCopy: { flex: 1, gap: 3 }, historyRange: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14 }, historyCount: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12 }, chevron: { color: "#17132A", fontSize: 29, lineHeight: 32 }, exportButton: { minHeight: 55, alignItems: "center", justifyContent: "center", backgroundColor: brown, borderRadius: 30, borderBottomWidth: 4, borderBottomColor: "#32146B", marginTop: 14 }, exportText: { color: "#FFFFFF", fontFamily: "Nunito_800ExtraBold", fontSize: 16 }, rangeHelper: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 11, marginTop: 8 }, tabSafe: { backgroundColor: "#FFFFFF" },
});
