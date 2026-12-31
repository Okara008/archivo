import { useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import TaskPageHeader from "../components/TaskPageHeader";
import { useTaskStore } from "../store/TaskStoreProvider";
import { useGoalStore } from "@/features/goals/store/GoalStoreProvider";

export default function TaskCategoriesView() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const store = useTaskStore();
  const goalStore = useGoalStore();
  const [active, setActive] = useState<"tasks" | "goals">(() => params.kind === "goals" ? "goals" : "tasks");
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const categories = active === "tasks" ? store.categories : goalStore.categories;

  function saveCategory() {
    const value = editingName.trim();
    if (!value || editingId === null) return;
    if (active === "tasks") store.renameCategory(editingId, value);
    setEditingId(null);
    setEditingName("");
  }

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.page}>
          <View style={styles.stickyHeader}><TaskPageHeader title="Categories" /></View>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.segment}>
            <Pressable onPress={() => { setActive("tasks"); setEditingId(null); }} style={[styles.segmentOption, active === "tasks" && styles.segmentActive]}>
              <Text style={[styles.segmentText, active === "tasks" && styles.segmentActiveText]}>Task categories</Text>
            </Pressable>
            <Pressable onPress={() => { setActive("goals"); setEditingId(null); }} style={[styles.segmentOption, active === "goals" && styles.segmentActive]}>
              <Text style={[styles.segmentText, active === "goals" && styles.segmentActiveText]}>Goal categories</Text>
            </Pressable>
          </View>

          <View style={styles.list}>
            {categories.map((category, index) => (
              <View key={category.id} style={[styles.row, index === categories.length - 1 && styles.lastRow]}>
                {editingId === category.id ? (
                  <TextInput value={editingName} onChangeText={setEditingName} style={styles.editInput} autoFocus />
                ) : <Text style={styles.categoryName}>{category.name}</Text>}
                {active === "tasks" ? (
                  <View style={styles.rowActions}>
                    <Pressable style={styles.actionButton} onPress={() => editingId === category.id ? saveCategory() : (setEditingId(category.id), setEditingName(category.name))}>
                      <Text style={styles.actionText}>{editingId === category.id ? "Save" : "Edit"}</Text>
                    </Pressable>
                    <Pressable style={styles.actionButton} onPress={() => store.deleteCategory(category.id)}>
                      <Text style={styles.deleteText}>Delete</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ))}
          </View>

          {active === "tasks" ? (
            <View style={styles.addSection}>
              <Text style={styles.label}>New category</Text>
              <TextInput value={name} onChangeText={setName} placeholder="Category name" placeholderTextColor="#77747F" style={styles.input} />
              <Pressable style={styles.addButton} onPress={() => { if (name.trim()) { store.addCategory(name.trim()); setName(""); } }}>
                <Text style={styles.addButtonText}>Add category</Text>
              </Pressable>
            </View>
          ) : null}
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
  segment: { flexDirection: "row", backgroundColor: "#FFFFFF", borderRadius: 20, padding: 4, marginBottom: 16 },
  segmentOption: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: 15, paddingHorizontal: 4 },
  segmentActive: { backgroundColor: "#B83218" },
  segmentText: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 13, textAlign: "center" },
  segmentActiveText: { color: "#FFFFFF", fontFamily: "Nunito_700Bold" },
  list: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderRadius: 23 },
  row: { minHeight: 66, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#E7E1F1" },
  lastRow: { borderBottomWidth: 0 },
  categoryName: { flex: 1, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15 },
  rowActions: { flexDirection: "row", gap: 7 },
  actionButton: { minWidth: 48, height: 42, paddingHorizontal: 9, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 22 },
  actionText: { color: "#B83218", fontFamily: "Nunito_400Regular", fontSize: 13 },
  deleteText: { color: "#B3133C", fontFamily: "Nunito_400Regular", fontSize: 13 },
  editInput: { flex: 1, height: 42, paddingHorizontal: 10, borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 16, fontFamily: "Nunito_400Regular", color: "#17132A" },
  addSection: { marginTop: 16 },
  label: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14, marginBottom: 7 },
  input: { height: 48, paddingHorizontal: 15, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 20, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15 },
  addButton: { height: 54, alignItems: "center", justifyContent: "center", backgroundColor: "#B83218", borderRadius: 28, borderBottomWidth: 4, borderBottomColor: "#2E1868", marginTop: 12 },
  addButtonText: { color: "#FFFFFF", fontFamily: "Nunito_800ExtraBold", fontSize: 16 },
});
