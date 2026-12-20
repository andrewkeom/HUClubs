import { Pressable, StyleSheet, Text } from "react-native";
import { Colors, Radius, Spacing, Typography } from "../constants/theme";

export default function AppButton(props) {
  return (
    <Pressable
      onPress={props.onPress}
      disabled={props.disabled}
      style={[styles.button, props.style, props.disabled ? styles.disabled : null]}
    >
      <Text style={styles.buttonText}>{props.text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.primary,
    padding: Spacing.small,
    borderRadius: Radius.default,
    alignItems: "center",
    minHeight: Spacing.minButtonHeight,
  },
  buttonText: {
    color: Colors.textOnPrimary,
    fontSize: Typography.body,
    fontWeight: Typography.weightMedium,
  },
  disabled: {
    opacity: 0.6,
  },
});
