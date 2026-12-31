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
import { useSignupViewModel } from "./useSignupViewModel";

export default function SignupView() {
  const viewModel = useSignupViewModel();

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
            <View style={styles.intro}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Start your accountability journey</Text>
            </View>
          </View>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Full name</Text>
              <TextInput
                value={viewModel.fullName}
                onChangeText={viewModel.setFullName}
                placeholder="Your name"
                placeholderTextColor="#77747F"
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                accessibilityLabel="Full name"
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Username</Text>
              <TextInput
                value={viewModel.username}
                onChangeText={viewModel.setUsername}
                placeholder="Choose a unique username"
                placeholderTextColor="#77747F"
                autoCapitalize="none"
                autoComplete="username-new"
                accessibilityLabel="Username"
                style={styles.input}
              />
            </View>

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
                placeholder="Create a password"
                placeholderTextColor="#77747F"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                accessibilityLabel="Password"
                returnKeyType="go"
                onSubmitEditing={viewModel.submitSignup}
                style={styles.input}
              />
            </View>

            <Text style={styles.passwordHint}>
              Use at least 8 characters with a letter and a number.
            </Text>

            {viewModel.errorMessage ? (
              <Text accessibilityRole="alert" style={styles.errorText}>
                {viewModel.errorMessage}
              </Text>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={viewModel.submitSignup}
                disabled={viewModel.isSubmitting}
                style={({ pressed }) => [
                  styles.button,
                  styles.primaryButton,
                  (pressed || viewModel.isSubmitting) && styles.pressed,
                ]}
              >
                <Text style={[styles.buttonText, styles.primaryButtonText]}>
                  {viewModel.isSubmitting ? "Creating account..." : "Sign Up"}
                </Text>
              </Pressable>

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
                <Text style={styles.footerText}>Already have an account? </Text>
                <Link href="/login" asChild>
                  <Pressable accessibilityRole="link" hitSlop={10}>
                    <Text style={[styles.footerText, styles.footerLink]}>Back to Login</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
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
    paddingBottom: 24,
  },
  stickyHeader: {
    paddingHorizontal: 20,
  },
  logo: {
    width: 250,
    height: 62,
    alignSelf: "center",
  },
  intro: {
    marginTop: 24,
    marginBottom: 20,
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
  passwordHint: {
    color: "#524A6B",
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    lineHeight: 18,
    marginTop: -2,
    marginBottom: 14,
  },
  errorText: {
    color: "#B3261E",
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    marginBottom: 10,
  },
  actions: {
    marginTop: "auto",
    paddingTop: 28,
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
    marginTop: 10,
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
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    paddingBottom: 8,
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
  pressed: {
    opacity: 0.85,
  },
});
