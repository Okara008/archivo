import { Link, type Href } from "expo-router";
import { ScrollView, Pressable, StyleSheet, Text } from "react-native";

type TaskSection = "list" | "board" | "filters" | "archive";
const items: { key: TaskSection; label: string; href: Href }[] = [
  { key: "list", label: "List", href: "/tasks" as Href },
  { key: "board", label: "Board", href: "/tasks/board" },
  { key: "filters", label: "Filter", href: "/tasks/filters" },
  { key: "archive", label: "Archive", href: "/tasks/archive" },
];

export default function TaskSectionTabs({ active }: { active: TaskSection }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {items.map((item) => (
        <Link key={item.key} href={item.href} asChild>
          <Pressable style={StyleSheet.flatten([styles.tab, item.key === active && styles.active])}>
            <Text style={[styles.text, item.key === active && styles.activeText]}>{item.label}</Text>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingBottom: 4 },
  tab: { minWidth: 76, height: 42, paddingHorizontal: 14, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 24 },
  active: { backgroundColor: "#B83218", borderColor: "#B83218" },
  text: { color: "#B83218", fontFamily: "Nunito_600SemiBold", fontSize: 14 },
  activeText: { color: "#FFFFFF" },
});
