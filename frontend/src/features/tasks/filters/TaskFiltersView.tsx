import { useState } from "react";
import { router, type Href } from "expo-router";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import TaskPageHeader from "../components/TaskPageHeader";
import { useTaskStore } from "../store/TaskStoreProvider";

const statuses = [
  { key: "all", label: "Any" },
  { key: "todo", label: "Pending" },
  { key: "in_progress", label: "In progress" },
  { key: "completed", label: "Done" },
];
const priorities = ["all", "low", "medium", "high"];

function OptionGroup({ title, options, value, onChange }: { title: string; options: { key: string; label: string }[]; value: string; onChange: (value: string) => void }) {
  return (
    <View style={styles.group}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={styles.tray}>
        {options.map((option) => (
          <Pressable key={option.key} onPress={() => onChange(option.key)} style={[styles.option, option.key === value && styles.selected]}>
            <Text style={[styles.optionText, option.key === value && styles.selectedText]}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function TaskFiltersView() {
  const { categories } = useTaskStore();
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [category, setCategory] = useState("all");
  const categoryOptions = [{ key: "all", label: "All" }, ...categories.map((item) => ({ key: String(item.id), label: item.name }))];

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.page}>
          <View style={styles.stickyHeader}><TaskPageHeader title="Filter tasks" /></View>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <OptionGroup title="Status" options={statuses} value={status} onChange={setStatus} />
            <OptionGroup title="Priority" options={priorities.map((item) => ({ key: item, label: item === "all" ? "Any" : item[0].toUpperCase() + item.slice(1) }))} value={priority} onChange={setPriority} />
            <OptionGroup title="Category" options={categoryOptions} value={category} onChange={setCategory} />
            <Pressable style={styles.manage} onPress={() => router.push("/tasks/categories")}>
              <Text style={styles.manageText}>Manage categories</Text>
            </Pressable>
          </ScrollView>
          <View style={styles.bottomActions}>
            <Pressable style={styles.apply} onPress={() => router.replace({ pathname: "/tasks" as Href, params: { status, priority, category } } as Href)}>
              <Text style={styles.applyText}>Apply filters</Text>
            </Pressable>
            <Pressable style={styles.clear} onPress={() => { setStatus("all"); setPriority("all"); setCategory("all"); router.replace("/tasks" as Href); }}>
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
          </View>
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
  group: { marginBottom: 16 },
  groupTitle: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14, lineHeight: 20, marginBottom: 8 },
  tray: { flexDirection: "row", backgroundColor: "#FFFFFF", borderRadius: 22, padding: 4 },
  option: { flex: 1, minHeight: 42, paddingHorizontal: 3, alignItems: "center", justifyContent: "center", borderRadius: 17 },
  selected: { backgroundColor: "#B83218" },
  optionText: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 12, textAlign: "center" },
  selectedText: { color: "#FFFFFF", fontFamily: "Nunito_700Bold" },
  manage: { height: 46, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 24 },
  manageText: { color: "#B83218", fontFamily: "Nunito_400Regular", fontSize: 14 },
  bottomActions: { paddingHorizontal: 20, paddingBottom: 14, gap: 10 },
  apply: { height: 54, alignItems: "center", justifyContent: "center", backgroundColor: "#B83218", borderRadius: 28, borderBottomWidth: 4, borderBottomColor: "#2E1868" },
  applyText: { color: "#FFFFFF", fontFamily: "Nunito_800ExtraBold", fontSize: 16 },
  clear: { height: 50, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderRadius: 28, borderBottomWidth: 4, borderBottomColor: "#2E1868" },
  clearText: { color: "#B83218", fontFamily: "Nunito_800ExtraBold", fontSize: 16 },
});
