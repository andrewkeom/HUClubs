import { StyleSheet, Text, View } from "react-native";
import { Colors, Radius, Spacing, Typography } from "../constants/theme";
import AppButton from "./AppButton";

export default function PersonRow(props) {
  let actions = [];
  if (props.actions) {
    actions = props.actions;
  }

  return (
    <View style={styles.row}>
      <View style={styles.info}>
        <Text style={styles.name}>{props.name}</Text>
        {props.subtitle && (
          <Text style={styles.subtitle}>{props.subtitle}</Text>
        )}
      </View>
      {actions.length > 0 && (
        <View style={styles.actions}>
          {actions.map((action) => {
            return (
              <AppButton
                key={action.label}
                text={action.label}
                onPress={action.onPress}
                style={[
                  styles.actionButton,
                  action.color ? { backgroundColor: action.color } : null,
                ]}
              />
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actionButton: {
    paddingHorizontal: Spacing.small,
    justifyContent: "center",
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.extraSmall,
  },
  info: {
    flex: 1,
    gap: Spacing.iconSpacing,
  },
  name: {
    color: Colors.text,
    fontSize: Typography.body,
    fontWeight: Typography.weightMedium,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.small,
    backgroundColor: Colors.surface,
    borderColor: Colors.border,
    borderRadius: Radius.default,
    borderWidth: 1,
    padding: Spacing.small,
  },
  subtitle: {
    color: Colors.mutedText,
    fontSize: Typography.small,
  },
});
