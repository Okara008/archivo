import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { router, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "../components/DashboardTabBar";

const moreItems = [
  { title: "Calendar", description: "Month and week views", icon: "calendar" },
  { title: "Progress", description: "Statistics and reports", icon: "progress" },
  { title: "AI Assistant", description: "Advice and motivation", icon: "assistant" },
  { title: "Settings", description: "Account, notifications, preferences", icon: "settings" },
] as const;

function MoreIcon({ name }: { name: (typeof moreItems)[number]["icon"] }) {
  const color = "#5B2FC0";
  const common = { stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      {name === "calendar" && (
        <>
          <Path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-12A1.5 1.5 0 0 1 5 5Z" {...common} />
          <Path d="M8 3.5v3M16 3.5v3M3.5 9h17" {...common} />
        </>
      )}
      {name === "progress" && (
        <>
          <Path d="M5 3.5h14A1.5 1.5 0 0 1 20.5 5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5Z" {...common} />
          <Path d="m7.5 12 3 3 6-6" {...common} />
        </>
      )}
      {name === "assistant" && <Path d="M4 12h15M12 5l7 7-7 7" {...common} />}
      {name === "settings" && (
        <>
          <Path d="M12 4v.1M12 12v.1M12 20v.1" {...common} strokeWidth={3} />
          <Path d="M12 4v.1M12 12v.1M12 20v.1" stroke={color} strokeWidth={3} strokeLinecap="round" />
        </>
      )}
    </Svg>
  );
}

export default function MoreView() {
  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.page}>
          <View style={styles.stickyHeader}><Text style={styles.title}>More</Text></View>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.list}>
              {moreItems.map((item, index) => (
                <Pressable key={item.title} onPress={() => {
                  if (item.title === "Calendar") router.push("/calendar" as Href);
                  if (item.title === "Progress") router.push("/progress" as Href);
                  if (item.title === "AI Assistant") router.push("/assistant" as Href);
                  if (item.title === "Settings") router.push("/settings" as Href);
                }} style={[styles.row, index === moreItems.length - 1 && styles.lastRow]}>
                  <View style={styles.icon}><MoreIcon name={item.icon} /></View>
                  <View style={styles.copy}>
                    <Text style={styles.itemTitle}>{item.title}</Text>
                    <Text style={styles.description}>{item.description}</Text>
                  </View>
                  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                    <Path d="m9 5 7 7-7 7" stroke="#17132A" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </Pressable>
              ))}
            </View>
          </ScrollView>
          <SafeAreaView edges={["bottom"]} style={styles.tabSafeArea}>
            <DashboardTabBar active="more" />
          </SafeAreaView>
        </View>
      </SafeAreaView>
    </MainBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 0 },
  stickyHeader: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20 },
  title: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 26, lineHeight: 34 },
  list: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderRadius: 24 },
  row: { minHeight: 72, flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#E8E3F1" },
  lastRow: { borderBottomWidth: 0 },
  icon: { width: 34, alignItems: "flex-start" },
  copy: { flex: 1 },
  itemTitle: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15, lineHeight: 21 },
  description: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, lineHeight: 18, marginTop: 2 },
  tabSafeArea: { backgroundColor: "#FFFFFF" },
});
