import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

export default function TaskPageHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={styles.row}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={styles.back}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path d="m15 5-7 7 7 7" stroke="#17132A" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: "row", alignItems: "center", marginBottom: 18 },
  back: { width: 34, height: 42, alignItems: "flex-start", justifyContent: "center" },
  title: { flex: 1, color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 25, lineHeight: 32 },
  right: { alignItems: "flex-end", justifyContent: "center" },
});
