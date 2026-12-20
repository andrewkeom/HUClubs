import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import * as z from "zod";

import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";
import AppTextInput from "../components/AppTextInput";
import { Colors, Spacing, Typography } from "../constants/theme";
import { useAuth } from "../context/AuthContext";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters."),
    email: z.email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password must be at most 72 characters."),
    confirmPassword: z.string(),
  })
  .refine(
    (data) => {
      return data.password === data.confirmPassword;
    },
    { error: "The passwords don't match." },
  );

export default function RegisterScreen() {
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRegister() {
    setError("");
    const cleanEmail = email.trim().toLowerCase();

    const result = registerSchema.safeParse({
      name: name,
      email: cleanEmail,
      password: password,
      confirmPassword: confirmPassword,
    });

    if (result.success === false) {
      setError(result.error.issues[0].message);
      return;
    }

    setIsSubmitting(true);
    try {
      await register(result.data.name, cleanEmail, password);
    } catch (e) {
      console.error(e);
      setError(e.message);
      setIsSubmitting(false);
    }
  }

  return (
    <AppScreen>
      <View style={styles.headingView}>
        <Text style={styles.heading}>Create your account</Text>
      </View>
      <Text style={styles.subHeading}>Student sign up</Text>

      <Text style={styles.label}>Full name</Text>
      <AppTextInput
        value={name}
        autoComplete="name"
        autoCapitalize="words"
        onChangeText={setName}
        placeholder="e.g. Lara Hajjar"
      />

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
        autoComplete="new-password"
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        onChangeText={setPassword}
        placeholder="At least 8 characters"
      />

      <Text style={styles.label}>Confirm password</Text>
      <AppTextInput
        value={confirmPassword}
        autoComplete="new-password"
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        onChangeText={setConfirmPassword}
        placeholder="Type the password again"
      />

      {error.length > 0 && <Text style={styles.error}>{error}</Text>}

      <View style={styles.button}>
        <AppButton
          text={isSubmitting ? "Creating account..." : "Create account"}
          onPress={handleRegister}
          disabled={isSubmitting}
        />
      </View>

      <Pressable
        style={styles.switchLink}
        onPress={() => {
          router.replace("/login");
        }}
      >
        <Text style={styles.switchText}>
          Already have an account?{" "}
          <Text style={styles.switchTextStrong}>Log in</Text>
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
    marginTop: Spacing.small,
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
