import { Link, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

type TabKey = "home" | "tasks" | "goals" | "habits" | "more";

const tabs: { key: TabKey; label: string }[] = [
  { key: "home", label: "Home" },
  { key: "tasks", label: "Tasks" },
  { key: "goals", label: "Goals" },
  { key: "habits", label: "Habits" },
  { key: "more", label: "More" },
];

function TabIcon({ name, color }: { name: TabKey; color: string }) {
  const common = { stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      {name === "home" && <Path d="M3.5 10.5 12 3.5l8.5 7M5.5 9.5V20h5v-6h3v6h5V9.5" {...common} />}
      {name === "tasks" && (
        <>
          <Path d="M5 3.5h14a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5Z" {...common} />
          <Path d="m7.5 12 3 3 6-6" {...common} />
        </>
      )}
      {name === "goals" && (
        <>
          <Circle cx={12} cy={12} r={8.2} {...common} />
          <Circle cx={12} cy={12} r={3.5} {...common} />
        </>
      )}
      {name === "habits" && <Path d="M12.5 2.8c.5 4.4 5.3 6 5.3 11.4A5.9 5.9 0 1 1 6 10c0 1.3.5 2.4 1.3 3.1.1-4 2-7.5 5.2-10.3Z" {...common} />}
      {name === "more" && (
        <>
          <Circle cx={5} cy={12} r={1.4} fill={color} />
          <Circle cx={12} cy={12} r={1.4} fill={color} />
          <Circle cx={19} cy={12} r={1.4} fill={color} />
        </>
      )}
    </Svg>
  );
}

function TabItem({ tab, active, activeColor }: { tab: (typeof tabs)[number]; active: TabKey; activeColor?: string }) {
  const isActive = tab.key === active;
  const color = isActive ? (activeColor ?? (active === "tasks" ? "#B83218" : active === "goals" ? "#0D746B" : active === "habits" ? "#A74700" : "#5B2FC0")) : "#5C5572";
  const content = (
    <View style={styles.item}>
      <TabIcon name={tab.key} color={color} />
      <Text style={[styles.label, { color }]}>{tab.label}</Text>
    </View>
  );

  if (tab.key === "home") {
    return <Link href="/dashboard" asChild><Pressable accessibilityRole="tab" accessibilityState={{ selected: isActive }}>{content}</Pressable></Link>;
  }
  if (tab.key === "tasks") {
    return <Link href={"/tasks" as Href} asChild><Pressable accessibilityRole="tab" accessibilityState={{ selected: isActive }}>{content}</Pressable></Link>;
  }
  if (tab.key === "goals") {
    return <Link href={"/goals" as Href} asChild><Pressable accessibilityRole="tab" accessibilityState={{ selected: isActive }}>{content}</Pressable></Link>;
  }
  if (tab.key === "habits") {
    return <Link href={"/habits" as Href} asChild><Pressable accessibilityRole="tab" accessibilityState={{ selected: isActive }}>{content}</Pressable></Link>;
  }
  if (tab.key === "more") {
    return <Link href="/more" asChild><Pressable accessibilityRole="tab" accessibilityState={{ selected: isActive }}>{content}</Pressable></Link>;
  }
  return <View accessibilityRole="tab" accessibilityState={{ disabled: true }}>{content}</View>;
}

export default function DashboardTabBar({ active, activeColor }: { active: TabKey; activeColor?: string }) {
  return (
    <View style={styles.bar}>
      {tabs.map((tab) => <TabItem key={tab.key} tab={tab} active={active} activeColor={activeColor} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 72,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E8E3F1",
  },
  item: {
    minWidth: 52,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  label: {
    fontFamily: "Nunito_400Regular",
    fontSize: 11,
    lineHeight: 15,
  },
});
