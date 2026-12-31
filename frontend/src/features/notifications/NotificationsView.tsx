import { router, type Href } from "expo-router";
import { Image } from "expo-image";
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import MainBackground from "@/components/MainBackground";
import { useNotificationsViewModel } from "./useNotificationsViewModel";

const snoozeOptions = [5, 15, 30, 60] as const;

function NotificationsHeader() {
  return (
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} style={styles.backButton}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
          <Path d="m15 5-7 7 7 7" stroke="#17132A" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Pressable>
      <Text style={styles.headerTitle}>Notifications</Text>
    </View>
  );
}

export default function NotificationsView() {
  const { notifications, snoozedMinutes, snoozeReminder } = useNotificationsViewModel();
  const hasNotifications = notifications.length > 0;

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <View style={styles.page}>
          <NotificationsHeader />
          {hasNotifications ? (
            <ScrollView style={styles.body} contentContainerStyle={styles.notificationList} showsVerticalScrollIndicator={false}>
              {notifications.map((notification) => (
                <View key={notification.id} style={styles.card}>
                  <Text style={styles.cardTitle}>{notification.title}</Text>
                  <Text style={styles.cardDetail}>{notification.detail}</Text>
                  {notification.kind === "upcoming" ? (
                    <>
                      <Text style={styles.snoozeLabel}>Snooze for</Text>
                      <View style={styles.snoozeOptions}>
                        {snoozeOptions.map((minutes) => {
                          const label = minutes === 60 ? "1 hour" : `${minutes} min`;
                          const selected = snoozedMinutes[notification.id] === minutes;
                          return (
                            <Pressable key={minutes} accessibilityRole="button" onPress={() => snoozeReminder(notification.id, minutes)} style={[styles.snoozeButton, selected && styles.snoozeSelected]}>
                              <Text style={[styles.snoozeText, selected && styles.snoozeTextSelected]}>{label}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </>
                  ) : null}
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyContent}>
              <Image source={require("../../../assets/logo/mascot.svg")} style={styles.emptyMascot} contentFit="contain" accessibilityLabel="Archievo mascot" />
              <Text style={styles.emptyTitle}>No notifications yet</Text>
              <Text style={styles.emptyDescription}>Reminders for your tasks, goals, milestones, events and habits will show up here.</Text>
            </View>
          )}
          {!hasNotifications ? (
            <Pressable accessibilityRole="button" onPress={() => router.push("/notification-settings" as Href)} style={styles.settingsButton}>
              <Text style={styles.settingsText}>Notification settings</Text>
            </Pressable>
          ) : null}
        </View>
      </SafeAreaView>
    </MainBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1 },
  header: { minHeight: 56, flexDirection: "row", alignItems: "center", paddingHorizontal: 20, paddingTop: 4 },
  backButton: { width: 38, height: 44, alignItems: "flex-start", justifyContent: "center" },
  headerTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 25, lineHeight: 33 },
  body: { flex: 1 },
  notificationList: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  card: { padding: 14, marginBottom: 14, backgroundColor: "#FFFFFF", borderWidth: 2, borderColor: "#D2C2F8", borderBottomWidth: 6, borderRadius: 24 },
  cardTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 15, lineHeight: 21 },
  cardDetail: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 13, lineHeight: 19, marginTop: 8 },
  snoozeLabel: { color: "#5C5572", fontFamily: "Nunito_400Regular", fontSize: 13, lineHeight: 18, marginTop: 12, marginBottom: 10 },
  snoozeOptions: { flexDirection: "row", gap: 7 },
  snoozeButton: { flex: 1, minWidth: 0, height: 44, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 24 },
  snoozeSelected: { backgroundColor: "#5B2FC0", borderColor: "#5B2FC0" },
  snoozeText: { color: "#5B2FC0", fontFamily: "Nunito_600SemiBold", fontSize: 12 },
  snoozeTextSelected: { color: "#FFFFFF" },
  emptyContent: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 36 },
  emptyMascot: { width: 120, height: 140, marginBottom: 14 },
  emptyTitle: { color: "#17132A", textAlign: "center", fontFamily: "Nunito_700Bold", fontSize: 23, lineHeight: 31 },
  emptyDescription: { color: "#17132A", textAlign: "center", fontFamily: "Nunito_400Regular", fontSize: 15, lineHeight: 24, marginTop: 16 },
  settingsButton: { height: 54, marginHorizontal: 20, marginBottom: 4, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D1C3F2", borderRadius: 28, borderBottomWidth: 4, borderBottomColor: "#2E1868" },
  settingsText: { color: "#5B2FC0", fontFamily: "Nunito_800ExtraBold", fontSize: 16 },
});
