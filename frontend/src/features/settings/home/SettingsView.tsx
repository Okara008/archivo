import { router, type Href } from "expo-router";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import MainBackground from "@/components/MainBackground";
import DashboardTabBar from "@/features/dashboard/components/DashboardTabBar";
import SettingsPageHeader from "../components/SettingsPageHeader";

const profileRow = { title: "Profile", description: "Personal details and logout", icon: "profile", href: "/profile" } as const;
const notificationsRow = { title: "Notification settings", description: "Reminders, quiet hours, controls", icon: "notifications", href: "/notification-settings" } as const;

function ItemIcon({ name }: { name: "profile" | "notifications" }) {
  return <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#5B2FC0" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    {name === "profile" ? <Path d="m3.5 10.5 8.5-7 8.5 7M5.5 9.5V20h5v-6h3v6h5V9.5" /> : <><Path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>}
  </Svg>;
}

export default function SettingsView() {
  return <MainBackground><StatusBar barStyle="dark-content" /><SafeAreaView style={styles.safeArea} edges={["top"]}>
    <View style={styles.page}><View style={styles.header}><SettingsPageHeader title="Settings" /></View><ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionTitle}>Profile &amp; Account</Text><View style={styles.card}><Pressable onPress={() => router.push(profileRow.href as Href)} style={[styles.row, styles.lastRow]}><View style={styles.icon}><ItemIcon name={profileRow.icon} /></View><View style={styles.copy}><Text style={styles.rowTitle}>{profileRow.title}</Text><Text style={styles.description}>{profileRow.description}</Text></View><Text style={styles.chevron}>›</Text></Pressable></View>
      <Text style={[styles.sectionTitle, styles.secondSection]}>Notifications</Text><View style={styles.card}><Pressable onPress={() => router.push(notificationsRow.href as Href)} style={[styles.row, styles.lastRow]}><View style={styles.icon}><ItemIcon name={notificationsRow.icon} /></View><View style={styles.copy}><Text style={styles.rowTitle}>{notificationsRow.title}</Text><Text style={styles.description}>{notificationsRow.description}</Text></View><Text style={styles.chevron}>›</Text></Pressable></View>
    </ScrollView><SafeAreaView edges={["bottom"]} style={styles.tabSafe}><DashboardTabBar active="more" /></SafeAreaView></View>
  </SafeAreaView></MainBackground>;
}

const styles = StyleSheet.create({ safeArea: { flex: 1 }, page: { flex: 1 }, header: { paddingHorizontal: 20, paddingTop: 8 }, scroll: { flex: 1 }, content: { paddingHorizontal: 20, paddingTop: 1 }, sectionTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 15, marginBottom: 10 }, secondSection: { marginTop: 20 }, card: { overflow: "hidden", backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 24 }, row: { minHeight: 72, flexDirection: "row", alignItems: "center", paddingHorizontal: 15, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#E8E3F1" }, lastRow: { borderBottomWidth: 0 }, icon: { width: 36 }, copy: { flex: 1 }, rowTitle: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15 }, description: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 12, marginTop: 3 }, chevron: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 28 }, tabSafe: { backgroundColor: "#FFFFFF" } });
