import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

const blue = "#1F5FBF";
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function toCalendarDate(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
export function parseCalendarDate(value: string) { const [year, month, day] = value.split("-").map(Number); return new Date(year || 2026, (month || 12) - 1, day || 16); }
export function formatCalendarDate(value: string) { const [year, month, day] = value.split("-"); return `${day}/${month}/${year}`; }
export function formatCalendarTime(value: string) { const [hourString = "16", minute = "00"] = value.split(":"); const hour = Number(hourString); return `${hour % 12 || 12}:${minute} ${hour >= 12 ? "PM" : "AM"}`; }
export function toCalendarTime(hour: number, minute: number, period: "AM" | "PM") { return `${String(hour % 12 + (period === "PM" ? 12 : 0)).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`; }

export default function CalendarDateTimeFields({ date, time, onDateChange, onTimeChange, dateLabel = "Date", timeLabel = "Start time" }: { date: string; time: string; onDateChange: (value: string) => void; onTimeChange: (value: string) => void; dateLabel?: string; timeLabel?: string }) {
  const [dateOpen, setDateOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => { const d = parseCalendarDate(date); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const start = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
  const firstWeekday = start.getDay();
  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: Math.ceil((firstWeekday + daysInMonth) / 7) * 7 }, (_, index) => { const d = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), index - firstWeekday + 1); return d.getMonth() === visibleMonth.getMonth() ? d : null; });
  const parsedTime = formatCalendarTime(time);
  const [h = "4", m = "00"] = parsedTime.split(":");
  const hour = Number(h); const minute = Number(m.slice(0, 2)); const period: "AM" | "PM" = parsedTime.endsWith("PM") ? "PM" : "AM";

  return <>
    <View style={styles.row}>
      <View style={styles.field}><Text style={styles.label}>{dateLabel}</Text><Pressable accessibilityRole="button" onPress={() => { setVisibleMonth(parseCalendarDate(date)); setDateOpen(true); }} style={styles.input}><Text style={styles.value}>{formatCalendarDate(date)}</Text></Pressable></View>
      <View style={styles.field}><Text style={styles.label}>{timeLabel}</Text><Pressable accessibilityRole="button" onPress={() => setTimeOpen(true)} style={styles.input}><Text style={styles.value}>{formatCalendarTime(time)}</Text></Pressable></View>
    </View>
    <Modal visible={dateOpen} transparent animationType="fade" onRequestClose={() => setDateOpen(false)}><View style={styles.backdrop}><View style={styles.dateModal}>
      <View style={styles.monthRow}><Pressable onPress={() => setVisibleMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}><Text style={styles.monthArrow}>‹</Text></Pressable><Text style={styles.monthTitle}>{monthNames[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}</Text><Pressable onPress={() => setVisibleMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}><Text style={styles.monthArrow}>›</Text></Pressable></View>
      <View style={styles.calendarGrid}>{["S", "M", "T", "W", "T", "F", "S"].map((label, index) => <Text key={`${label}-${index}`} style={styles.weekLabel}>{label}</Text>)}{days.map((d, index) => d ? <Pressable key={index} onPress={() => { onDateChange(toCalendarDate(d)); setDateOpen(false); }} style={[styles.day, toCalendarDate(d) === date && styles.daySelected]}><Text style={[styles.dayText, toCalendarDate(d) === date && styles.dayTextSelected]}>{d.getDate()}</Text></Pressable> : <View key={index} style={styles.day} />)}</View>
      <Pressable onPress={() => setDateOpen(false)} style={styles.closeButton}><Text style={styles.closeText}>Cancel</Text></Pressable>
    </View></View></Modal>
    <Modal visible={timeOpen} transparent animationType="fade" onRequestClose={() => setTimeOpen(false)}><TimePicker initialHour={hour} initialMinute={minute} initialPeriod={period} onCancel={() => setTimeOpen(false)} onDone={(newHour, newMinute, newPeriod) => { onTimeChange(toCalendarTime(newHour, newMinute, newPeriod)); setTimeOpen(false); }} /></Modal>
  </>;
}

function TimePicker({ initialHour, initialMinute, initialPeriod, onCancel, onDone }: { initialHour: number; initialMinute: number; initialPeriod: "AM" | "PM"; onCancel: () => void; onDone: (hour: number, minute: number, period: "AM" | "PM") => void }) {
  const [hour, setHour] = useState(initialHour); const [minute, setMinute] = useState(initialMinute); const [period, setPeriod] = useState(initialPeriod);
  return <View style={styles.backdrop}><View style={styles.timeModal}><Text style={styles.modalTitle}>Choose time</Text><View style={styles.pickerRow}>
    <View style={styles.pickerCol}><Pressable onPress={() => setHour((v) => v % 12 + 1)}><Text style={styles.pickerArrow}>▲</Text></Pressable><Text style={styles.pickerValue}>{hour}</Text><Pressable onPress={() => setHour((v) => (v + 10) % 12 + 1)}><Text style={styles.pickerArrow}>▼</Text></Pressable></View><Text style={styles.pickerColon}>:</Text>
    <View style={styles.pickerCol}><Pressable onPress={() => setMinute((v) => (v + 5) % 60)}><Text style={styles.pickerArrow}>▲</Text></Pressable><Text style={styles.pickerValue}>{String(minute).padStart(2, "0")}</Text><Pressable onPress={() => setMinute((v) => (v + 55) % 60)}><Text style={styles.pickerArrow}>▼</Text></Pressable></View>
    <Pressable onPress={() => setPeriod((v) => v === "AM" ? "PM" : "AM")} style={styles.periodButton}><Text style={styles.pickerValue}>{period}</Text></Pressable>
  </View><View style={styles.actionRow}><Pressable onPress={onCancel} style={styles.cancelButton}><Text style={styles.cancelText}>Cancel</Text></Pressable><Pressable onPress={() => onDone(hour, minute, period)} style={styles.doneButton}><Text style={styles.doneText}>Done</Text></Pressable></View></View></View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8 }, field: { flex: 1 }, label: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14, marginBottom: 7 }, input: { height: 48, paddingHorizontal: 14, justifyContent: "center", backgroundColor: "#FFFFFF", borderRadius: 22, borderWidth: 1, borderColor: "#D2CBE3" }, value: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15 },
  backdrop: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(23,19,42,0.4)", paddingHorizontal: 26 }, dateModal: { width: "100%", maxWidth: 360, borderRadius: 22, backgroundColor: "#FFFFFF", padding: 18 }, monthRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }, monthArrow: { color: blue, fontSize: 30, paddingHorizontal: 8 }, monthTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 17 }, calendarGrid: { flexDirection: "row", flexWrap: "wrap" }, weekLabel: { width: "14.28%", textAlign: "center", color: "#5C5572", fontFamily: "Nunito_600SemiBold", fontSize: 12, paddingVertical: 7 }, day: { width: "14.28%", aspectRatio: 1, alignItems: "center", justifyContent: "center" }, daySelected: { backgroundColor: blue, borderRadius: 24 }, dayText: { color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 14 }, dayTextSelected: { color: "#FFFFFF" }, closeButton: { alignSelf: "flex-end", padding: 10 }, closeText: { color: blue, fontFamily: "Nunito_600SemiBold", fontSize: 14 },
  timeModal: { width: "100%", maxWidth: 330, borderRadius: 22, backgroundColor: "#FFFFFF", padding: 20 }, modalTitle: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 19, textAlign: "center" }, pickerRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 12, marginVertical: 18 }, pickerCol: { alignItems: "center", gap: 5 }, pickerArrow: { color: blue, fontSize: 17 }, pickerValue: { color: "#17132A", fontFamily: "Nunito_700Bold", fontSize: 23 }, pickerColon: { color: "#17132A", fontSize: 24 }, periodButton: { marginLeft: 8, paddingHorizontal: 12, paddingVertical: 9, backgroundColor: "#EFF4FC", borderRadius: 12 }, actionRow: { flexDirection: "row", justifyContent: "flex-end", gap: 10 }, cancelButton: { minWidth: 78, minHeight: 42, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: "#F3F1F8" }, cancelText: { color: "#5C5572", fontFamily: "Nunito_600SemiBold" }, doneButton: { minWidth: 78, minHeight: 42, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: blue }, doneText: { color: "#FFFFFF", fontFamily: "Nunito_700Bold" },
});
