import Ionicons from "@react-native-vector-icons/ionicons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import AppScreen from "../../../components/AppScreen";
import EmptyState from "../../../components/EmptyState";
import { Colors, Radius, Spacing, Typography } from "../../../constants/theme";
import { clubs, users } from "../../../data/mockData";

export default function ClubDetails() {
  const { id } = useLocalSearchParams();
  const clubId = Number(id);

  let content;
  const foundClub = clubs.find((club) => {
    if (club.id === clubId) {
      return true;
    }
    return false;
  });

  if (!foundClub) {
    content = (
      <EmptyState
        onPress={() => {
          router.back();
        }}
        buttonText="Back to clubs"
        message="Club not found"
      />
    );
  } else {
    const clubOfficers = users.filter((u) => {
      if (u.role === "officer" && u.clubId === foundClub.id) {
        return true;
      }
      return false;
    });
    content = (
      <View style={styles.viewGap}>
        <Text style={styles.title}>{foundClub.name}</Text>
        <View style={styles.category}>
          <Text style={styles.categoryText}>{foundClub.category}</Text>
        </View>
        <Text style={styles.description}>{foundClub.description}</Text>
        <View style={styles.locationRow}>
          <Ionicons
            name="location-outline"
            size={Spacing.iconSmall}
            color={Colors.accent}
          />
          <Text style={styles.location}>{foundClub.meetingPlace}</Text>
        </View>
        <View style={styles.viewGapOfficer}>
          <Text style={styles.sectionHeading}>Officers</Text>
          {clubOfficers.map((clubOfficer) => {
            return (
              <View key={clubOfficer.id} style={styles.viewGapOfficer}>
                <Text style={styles.name}>{clubOfficer.name}</Text>
                <Text style={styles.position}>{clubOfficer.position}</Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <AppScreen>
      <Stack.Screen
        options={{ title: foundClub ? foundClub.name : "Club details" }}
      />
      {content}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  category: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.pill,
    alignSelf: "flex-start",
    padding: Spacing.extraSmall,
  },
  categoryText: {
    color: Colors.primary,
    fontSize: Typography.small,
    fontWeight: Typography.weightMedium,
  },
  description: {
    color: Colors.text,
    fontWeight: Typography.weightRegular,
    fontSize: Typography.body,
  },
  location: {
    color: Colors.text,
    fontSize: Typography.body,
    fontWeight: Typography.weightRegular,
  },
  locationRow: {
    flexDirection: "row",
    gap: Spacing.iconSpacing,
    alignItems: "center",
  },
  name: {
    color: Colors.text,
    fontWeight: Typography.weightMedium,
    fontSize: Typography.body,
  },
  position: {
    color: Colors.mutedText,
    fontSize: Typography.small,
  },
  sectionHeading: {
    fontSize: Typography.heading2,
    fontWeight: Typography.weightMedium,
    color: Colors.primary,
  },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.weightStrong,
    color: Colors.text,
  },
  viewGap: {
    gap: Spacing.small,
  },
  viewGapOfficer: {
    gap: Spacing.extraSmall,
  },
});
