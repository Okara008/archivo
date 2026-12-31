import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function CalendarPageHeader({ title }: { title: string }) {
  return <View style={styles.row}><Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}><Text style={styles.arrow}>‹</Text></Pressable><Text style={styles.title}>{title}</Text></View>;
}
const styles = StyleSheet.create({ row: { minHeight: 48, flexDirection: "row", alignItems: "center", marginBottom: 14 }, back: { width: 34, height: 42, justifyContent: "center" }, arrow: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 33, lineHeight: 36 }, title: { flex: 1, color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 25, lineHeight: 32 } });
