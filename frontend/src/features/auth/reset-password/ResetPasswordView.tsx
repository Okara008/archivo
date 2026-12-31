import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import { useResetPasswordViewModel } from "./useResetPasswordViewModel";

export default function ResetPasswordView() {
  const viewModel = useResetPasswordViewModel();
  const savePassword = () => { if (viewModel.submit()) router.replace("/login" as Href); };
  return <MainBackground><StatusBar barStyle="dark-content" /><SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
    <KeyboardAvoidingView style={styles.safeArea} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}><Image source={require("../../../../assets/logo/logo.png")} style={styles.logo} contentFit="contain" contentPosition="center" accessibilityLabel="Archievo" /></View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Reset Password</Text><Text style={styles.subtitle}>Choose a new password for your account.</Text>
        <Text style={styles.label}>New password</Text><TextInput value={viewModel.password} onChangeText={viewModel.setPassword} placeholder="Enter new password" placeholderTextColor="#858585" secureTextEntry autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" style={styles.input} />
        <Text style={[styles.label, styles.confirmLabel]}>Confirm password</Text><TextInput value={viewModel.confirmPassword} onChangeText={viewModel.setConfirmPassword} placeholder="Repeat new password" placeholderTextColor="#858585" secureTextEntry autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" returnKeyType="done" onSubmitEditing={savePassword} style={styles.input} />
        <Text style={styles.hint}>Use at least 8 characters with a letter and a number.</Text>
        {viewModel.errorMessage ? <Text accessibilityRole="alert" style={styles.error}>{viewModel.errorMessage}</Text> : null}
        <Pressable accessibilityRole="button" onPress={savePassword} style={({ pressed }) => [styles.button, pressed && styles.pressed]}><Text style={styles.buttonText}>Save new password</Text></Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView></MainBackground>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, header: { paddingHorizontal: 20 }, logo: { width: 250, height: 62, alignSelf: "center" }, scroll: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 20 }, title: { color: "#17132A", fontFamily: "Nunito_800ExtraBold", fontSize: 28, lineHeight: 38 }, subtitle: { color: "#524A6B", fontFamily: "Nunito_400Regular", fontSize: 15, lineHeight: 21, marginTop: 4, marginBottom: 18 }, label: { color: "#17132A", fontFamily: "Nunito_600SemiBold", fontSize: 14, lineHeight: 19, marginBottom: 7 }, confirmLabel: { marginTop: 16 }, input: { height: 48, paddingHorizontal: 14, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#CFC5EA", borderRadius: 24, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15 }, hint: { color: "#524A6B", fontFamily: "Nunito_400Regular", fontSize: 13, lineHeight: 18, marginTop: 14 }, error: { color: "#B3261E", fontFamily: "Nunito_600SemiBold", fontSize: 13, marginTop: 8 }, button: { height: 56, alignItems: "center", justifyContent: "center", backgroundColor: "#5B2FC0", borderRadius: 30, borderBottomWidth: 4, borderBottomColor: "#2E1868", marginTop: 16 }, buttonText: { color: "#FFFFFF", fontFamily: "Nunito_800ExtraBold", fontSize: 16 }, pressed: { opacity: 0.84 },
});
