import { Image } from "expo-image";
import { Link, router, type Href } from "expo-router";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import { useForgotPasswordViewModel } from "./useForgotPasswordViewModel";

export default function ForgotPasswordView() {
  const viewModel = useForgotPasswordViewModel();
  const sendLink = () => {
    const email = viewModel.submit();
    if (email) router.push({ pathname: "/reset-password", params: { email } } as Href);
  };
  return <MainBackground><StatusBar barStyle="dark-content" /><SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
    <KeyboardAvoidingView style={styles.safeArea} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}><Image source={require("../../../../assets/logo/logo.png")} style={styles.logo} contentFit="contain" contentPosition="center" accessibilityLabel="Archievo" /></View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Forgot Password</Text><Text style={styles.subtitle}>Enter your email and we’ll send you a reset link.</Text>
        <Text style={styles.label}>Email address</Text><TextInput value={viewModel.email} onChangeText={viewModel.setEmail} placeholder="you@example.com" placeholderTextColor="#858585" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" returnKeyType="send" onSubmitEditing={sendLink} style={styles.input} />
        {viewModel.errorMessage ? <Text accessibilityRole="alert" style={styles.error}>{viewModel.errorMessage}</Text> : null}
        <Pressable accessibilityRole="button" onPress={sendLink} style={({ pressed }) => [styles.button, styles.primary, pressed && styles.pressed]}><Text style={[styles.buttonText, styles.primaryText]}>Send reset link</Text></Pressable>
        <Link href="/login" asChild><Pressable accessibilityRole="button" style={({ pressed }) => [styles.button, styles.secondary, pressed && styles.pressed]}><Text style={[styles.buttonText, styles.secondaryText]}>Back to Login</Text></Pressable></Link>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView></MainBackground>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, header: { paddingHorizontal: 20 }, logo: { width: 250, height: 62, alignSelf: "center" }, scroll: { flex: 1 }, content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 20 }, title: { color: "#17132A", fontFamily: "Nunito_800ExtraBold", fontSize: 28, lineHeight: 38 }, subtitle: { color: "#524A6B", fontFamily: "Nunito_400Regular", fontSize: 15, lineHeight: 21, marginTop: 4, marginBottom: 18 }, label: { color: "#17132A", fontFamily: "Nunito_600SemiBold", fontSize: 14, lineHeight: 19, marginBottom: 7 }, input: { height: 48, paddingHorizontal: 14, backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#CFC5EA", borderRadius: 24, color: "#17132A", fontFamily: "Nunito_400Regular", fontSize: 15 }, error: { color: "#B3261E", fontFamily: "Nunito_600SemiBold", fontSize: 13, marginTop: 8 }, button: { height: 56, borderRadius: 30, borderBottomWidth: 4, borderBottomColor: "#2E1868", alignItems: "center", justifyContent: "center" }, primary: { backgroundColor: "#5B2FC0", marginTop: 14 }, secondary: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#CFC5EA", marginTop: 10 }, buttonText: { fontFamily: "Nunito_800ExtraBold", fontSize: 16 }, primaryText: { color: "#FFFFFF" }, secondaryText: { color: "#5B2FC0" }, pressed: { opacity: 0.84 },
});
