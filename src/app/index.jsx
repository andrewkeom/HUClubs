import { Redirect, router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import AppButton from "../components/AppButton";
import AppScreen from "../components/AppScreen";
import { Colors, Spacing, Typography } from "../constants/theme";
import { useAuth } from "../context/AuthContext";

export default function WelcomeScreen() {
  const { user } = useAuth();

  if (user !== null) {
    return <Redirect href="/events"></Redirect>;
  }

  return (
    <AppScreen centered>
      <View style={styles.titleView}>
        <Text style={styles.title}>HU Clubs</Text>
        <Text style={styles.description}>
          Browse Haigazian clubs and events
        </Text>
      </View>
      <View style={styles.buttonView}>
        <AppButton
          text="Log in"
          onPress={() => {
            router.push("/login");
          }}
        />
        <AppButton
          text="Create account"
          style={{ backgroundColor: Colors.accent }}
          onPress={() => {
            router.push("/register");
          }}
        />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  buttonView: {
    gap: Spacing.small,
    paddingHorizontal: Spacing.extraLarge,
  },
  description: {
    fontSize: Typography.body,
    fontWeight: Typography.weightRegular,
    color: Colors.mutedText,
  },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.weightStrong,
    color: Colors.primary,
  },
  titleView: {
    gap: Spacing.extraSmall,
    marginBottom: Spacing.large,
    alignItems: "center",
  },
});
