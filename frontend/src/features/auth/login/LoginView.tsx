import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import MainBackground from "@/components/MainBackground";
import { useLoginViewModel } from "./useLoginViewModel";

export default function LoginView() {
  const viewModel = useLoginViewModel();

  return (
    <MainBackground>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          style={styles.safeArea}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.stickyHeader}>
            <Image
              source={require("../../../../assets/logo/logo.png")}
              style={styles.logo}
              contentFit="contain"
              contentPosition="center"
              accessibilityLabel="Archievo"
            />
            <View style={styles.welcomeRow}>
              <View style={styles.welcomeCopy}>
                <Text style={styles.title}>Welcome Back</Text>
                <Text style={styles.subtitle}>Sign in to continue</Text>
              </View>
              <Image
                source={require("../../../../assets/logo/mascot.svg")}
                style={styles.mascot}
                contentFit="contain"
                accessibilityLabel="Archievo mascot"
              />
            </View>
          </View>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email address</Text>
              <TextInput
                value={viewModel.email}
                onChangeText={viewModel.setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#77747F"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                accessibilityLabel="Email address"
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                value={viewModel.password}
                onChangeText={viewModel.setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#77747F"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                accessibilityLabel="Password"
                returnKeyType="go"
                onSubmitEditing={viewModel.submitLogin}
                style={styles.input}
              />
            </View>

            <Link href="/forgot-password" asChild>
              <Pressable accessibilityRole="link" style={styles.forgotLink}>
                <Text style={styles.forgotText}>Forgot password?</Text>
              </Pressable>
            </Link>

            {viewModel.errorMessage ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {viewModel.errorMessage}
              </Text>
            ) : null}

            <Pressable
              accessibilityRole="button"
              onPress={viewModel.submitLogin}
              disabled={viewModel.isSubmitting}
              style={({ pressed }) => [
                styles.button,
                styles.primaryButton,
                (pressed || viewModel.isSubmitting) && styles.pressed,
              ]}
            >
              <Text style={[styles.buttonText, styles.primaryButtonText]}>
                {viewModel.isSubmitting ? "Signing in..." : "Login"}
              </Text>
            </Pressable>

            <Text style={styles.orText}>or</Text>

            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.buttonText, styles.secondaryButtonText]}>
                Continue with Google
              </Text>
            </Pressable>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don’t have an account?</Text>
              <Link href="/sign-up" asChild>
                <Pressable accessibilityRole="link" hitSlop={10}>
                  <Text style={[styles.footerText, styles.footerLink]}>Sign Up</Text>
                </Pressable>
              </Link>
            </View>
            <Link href="/dashboard" style={styles.temporaryDashboardLink}>
              Dashboard
            </Link>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </MainBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 0,
  },
  stickyHeader: {
    paddingHorizontal: 20,
  },
  logo: {
    width: 250,
    height: 62,
    alignSelf: "center",
  },
  welcomeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 24,
    marginBottom: 16,
  },
  welcomeCopy: {
    flex: 1,
  },
  title: {
    color: "#17132A",
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 28,
    fontWeight: "900",
    lineHeight: 38,
  },
  subtitle: {
    color: "#524A6B",
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    lineHeight: 20,
    marginTop: 4,
  },
  mascot: {
    width: 80,
    height: 80,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  label: {
    color: "#17132A",
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: "#CFC5EA",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    color: "#17132A",
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
  },
  forgotLink: {
    alignSelf: "flex-end",
    paddingVertical: 13,
    marginBottom: 14,
  },
  forgotText: {
    color: "#5B2FC0",
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    lineHeight: 18,
    textDecorationLine: "underline",
  },
  errorText: {
    color: "#B3261E",
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    marginBottom: 10,
  },
  button: {
    height: 56,
    borderRadius: 28,
    borderBottomWidth: 4,
    borderBottomColor: "#2E1868",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButton: {
    backgroundColor: "#5B2FC0",
  },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#CFC5EA",
  },
  buttonText: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 16,
  },
  primaryButtonText: {
    color: "#FFFFFF",
  },
  secondaryButtonText: {
    color: "#4B2A9E",
  },
  pressed: {
    opacity: 0.85,
  },
  orText: {
    color: "#524A6B",
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 14,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: "auto",
    paddingTop: 24,
    paddingBottom: 28,
  },
  footerText: {
    color: "#17132A",
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    lineHeight: 20,
  },
  footerLink: {
    color: "#5B2FC0",
    fontFamily: "Nunito_700Bold",
    textDecorationLine: "underline",
  },
  temporaryDashboardLink: {
    alignSelf: "center",
    color: "#827A97",
    fontFamily: "Nunito_400Regular",
    fontSize: 11,
    lineHeight: 16,
    marginTop: -16,
    marginBottom: 6,
  },
});
