import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import * as z from "zod";

import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";
import AppTextInput from "../components/AppTextInput";
import { Colors, Spacing, Typography } from "../constants/theme";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginSchema = z.object({
    email: z.email("Enter a valid email address."),
    password: z.string().min(7, "Use at least 7 characters for the password."),
  });

  async function handleLogin() {
    setError("");
    const cleanEmail = email.trim().toLowerCase();

    const result = loginSchema.safeParse({
      email: cleanEmail,
      password: password,
    });

    if (result.success === false) {
      setError(result.error.issues[0].message);
      return;
    }

    setIsSubmitting(true);
    try {
      await login(cleanEmail, password);
    } catch (e) {
      console.error(e);
      setError(e.message);
      setIsSubmitting(false);
    }
  }

  return (
    <AppScreen>
      <View style={styles.headingView}>
        <Text style={styles.heading}>Welcome back!</Text>
      </View>
      <Text style={styles.subHeading}>Log in to your account</Text>
      <Text style={styles.label}>Email</Text>

      <AppTextInput
        value={email}
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setEmail}
        placeholder="Please enter your email address"
        keyboardType="email-address"
      />

      <Text style={styles.label}>Password</Text>
      <AppTextInput
        value={password}
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        onChangeText={setPassword}
        placeholder="Please enter your password"
      />

      {/* Show form errors for all fields */}
      {error.length > 0 && <Text style={styles.error}>{error}</Text>}

      <View style={styles.button}>
        <AppButton
          text={isSubmitting ? "Logging in..." : "Log in"}
          onPress={handleLogin}
          disabled={isSubmitting}
        />
      </View>

      <Pressable
        style={styles.switchLink}
        onPress={() => {
          router.replace("/register");
        }}
      >
        <Text style={styles.switchText}>
          Don&apos;t have an account?{" "}
          <Text style={styles.switchTextStrong}>Create one</Text>
        </Text>
      </Pressable>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  button: {
    marginTop: Spacing.medium,
  },
  error: {
    color: Colors.danger,
  },
  heading: {
    fontSize: Typography.title,
    fontWeight: Typography.weightStrong,
    color: Colors.primary,
    marginBottom: Spacing.small,
  },
  headingView: {
    alignItems: "center",
  },
  label: {
    fontSize: Typography.body,
    color: Colors.primary,
    marginTop: Spacing.medium,
  },
  subHeading: {
    fontSize: Typography.heading2,
    fontWeight: Typography.weightMedium,
    color: Colors.accent,
  },
  switchLink: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: Spacing.minButtonHeight,
    marginTop: Spacing.small,
  },
  switchText: {
    fontSize: Typography.body,
    color: Colors.mutedText,
  },
  switchTextStrong: {
    color: Colors.primary,
    fontWeight: Typography.weightMedium,
  },
});
