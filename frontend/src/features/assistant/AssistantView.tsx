import { useState } from "react";
import { Image } from "expo-image";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "@/features/dashboard/components/DashboardTabBar";
import { useTaskStore } from "@/features/tasks/store/TaskStoreProvider";
import { useHabitStore } from "@/features/habits/store/HabitStoreProvider";
import { useGoalStore } from "@/features/goals/store/GoalStoreProvider";
import { useLocalDatabase } from "@/lib/data/useLocalDatabase";

type Message = { id: number; from: "assistant" | "user"; text: string };
const suggestions = ["How to use the app", "Task advice", "Review my progress", "Suggest habits", "Motivate me"];
const initialMessages: Message[] = [
  { id: 1, from: "assistant", text: "Hey! I’m Blaze. What are we tackling today?" },
  { id: 2, from: "user", text: "Give me a study plan for this week." },
  { id: 3, from: "assistant", text: "Here’s a simple plan:\n• Today: finish your project report (6:00 PM)\n• Thursday: read one chapter\n• Friday: revise for your final exams\nYou’ve kept a 16-day streak. Keep it up!" },
  { id: 4, from: "user", text: "How do I add a task?" },
  { id: 5, from: "assistant", text: "Tap Add Task on your dashboard, enter a title, date and time, then tap Save task." },
];

function getReply(question: string, pendingTasks: { title: string; deadline_at: string | null }[], habitNames: string[], goalCount: number, completedCount: number) {
  const query = question.toLowerCase();
  if (query.includes("how") && (query.includes("task") || query.includes("use") || query.includes("app"))) return "Tap Add Task on your dashboard, enter a title, date and time, then tap Save task. You can also use the Tasks tab to filter, edit, or archive tasks.";
  if (query.includes("study plan") || query.includes("plan for this week")) return "Here’s a simple plan:\n• Today: finish your project report (6:00 PM)\n• Thursday: read one chapter\n• Friday: spend 30 minutes reviewing your exam topics\nYou’ve kept a 16-day habit streak. Keep it up!";
  if (query.includes("advice") || query.includes("priorit")) {
    const first = pendingTasks[0];
    return first ? `Start with “${first.title}”${first.deadline_at ? `, due ${first.deadline_at.slice(0, 10)}` : ""}. Break it into one small next step, then move on to the next deadline.` : "Your task list is clear. Pick one small step toward a goal and schedule it today.";
  }
  if (query.includes("progress") || query.includes("review")) return `You have completed ${completedCount} tasks in your progress history and have ${goalCount} active goals. Your habit history shows a 16-day streak. Keep building on that consistency.`;
  if (query.includes("habit")) return habitNames.length ? `You’re tracking ${habitNames.join(", ")}. Keep your current routine, and try checking in right after the activity so it’s easy to remember.` : "Start with one small habit you can repeat at the same time each day.";
  if (query.includes("motivat")) return "You don’t need to finish everything at once. Choose one task, give it your focus for 20 minutes, and count that as progress. You’ve already built a 16-day habit streak.";
  const first = pendingTasks[0];
  return first ? `I can help you plan around “${first.title}.” Try choosing the next small action and setting aside a focused block for it. What would you like to work on first?` : "I can help you plan tasks, review your progress, or build a habit. What would you like to focus on?";
}

export default function AssistantView() {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const { tasks } = useTaskStore(); const { habits } = useHabitStore(); const { goals } = useGoalStore();
  const { database } = useLocalDatabase();
  const pendingTasks = tasks.filter((task) => task.status !== "completed" && !task.archived_at && task.parent_task_id === null).sort((a, b) => (a.deadline_at ?? "9999").localeCompare(b.deadline_at ?? "9999"));
  const completedCount = new Set(database.progress_log.filter((item) => item.kind === "task_completed").map((item) => item.source_id)).size;
  const send = (text = draft) => {
    const question = text.trim();
    if (!question) return;
    const id = Date.now();
    const answer = getReply(question, pendingTasks, habits.map((habit) => habit.name), goals.filter((goal) => !goal.archived_at).length, completedCount);
    setMessages((items) => [...items, { id, from: "user", text: question }, { id: id + 1, from: "assistant", text: answer }]);
    setDraft("");
  };

  return <MainBackground><StatusBar barStyle="dark-content" /><SafeAreaView style={styles.safeArea} edges={["top"]}>
    <View style={styles.page}>
      <View style={styles.header}><View style={styles.titleRow}><Text style={styles.title}>AI Assistant</Text><Image source={require("../../../assets/logo/mascot.svg")} style={styles.mascot} contentFit="contain" accessibilityLabel="Blaze, the Archievo mascot" /></View></View>
      <ScrollView style={styles.chatScroll} contentContainerStyle={styles.chatContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {messages.map((message) => <View key={message.id} style={[styles.bubble, message.from === "user" ? styles.userBubble : styles.assistantBubble]}><Text style={[styles.messageText, message.from === "user" && styles.userText]}>{message.text}</Text></View>)}
        <Text style={styles.disclaimer}>I can guide and suggest. You make the changes in the app.</Text>
      </ScrollView>
      <View style={styles.composerArea}>
        <View style={styles.suggestions}>{suggestions.map((item) => <Pressable key={item} onPress={() => send(item)} style={styles.suggestion}><Text style={styles.suggestionText}>{item}</Text></Pressable>)}</View>
        <View style={styles.inputRow}><TextInput value={draft} onChangeText={setDraft} placeholder="Type a message..." placeholderTextColor="#858585" returnKeyType="send" onSubmitEditing={() => send()} style={styles.input} /><Pressable accessibilityRole="button" accessibilityLabel="Send message" onPress={() => send()} style={styles.sendButton}><Svg width={24} height={24} viewBox="0 0 24 24" fill="none"><Path d="M4 12h15m-7-7 7 7-7 7" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg></Pressable></View>
      </View>
      <SafeAreaView edges={["bottom"]} style={styles.tabSafe}><DashboardTabBar active="more" /></SafeAreaView>
    </View>
  </SafeAreaView></MainBackground>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, page: { flex: 1 }, header: { paddingHorizontal: 20, paddingTop: 9, paddingBottom: 4 }, titleRow: { height: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, title: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 26, lineHeight: 34 }, mascot: { width: 46, height: 46 }, chatScroll: { flex: 1 }, chatContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10, gap: 12 }, bubble: { maxWidth: "86%", paddingHorizontal: 15, paddingVertical: 12, borderRadius: 24 }, assistantBubble: { alignSelf: "flex-start", backgroundColor: "#FFFFFF" }, userBubble: { alignSelf: "flex-end", backgroundColor: "#5B2FC0" }, messageText: { color: "#211D30", fontFamily: "Nunito_400Regular", fontSize: 14, lineHeight: 21 }, userText: { color: "#FFFFFF" }, disclaimer: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, marginTop: 1 }, composerArea: { paddingHorizontal: 20, paddingTop: 5, paddingBottom: 10 }, suggestions: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 9 }, suggestion: { minHeight: 38, alignItems: "center", justifyContent: "center", paddingHorizontal: 13, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D2CBE3", borderRadius: 22 }, suggestionText: { color: "#5B2FC0", fontFamily: "Nunito_400Regular", fontSize: 12 }, inputRow: { flexDirection: "row", alignItems: "center", gap: 8 }, input: { flex: 1, minHeight: 48, paddingHorizontal: 15, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D2CBE3", borderRadius: 25, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14 }, sendButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center", backgroundColor: "#5B2FC0", borderRadius: 18 }, tabSafe: { backgroundColor: "#FFFFFF" },
});
