import Ionicons from "@react-native-vector-icons/ionicons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, Text, ToastAndroid, View } from "react-native";
import AppButton from "../../../components/AppButton";
import AppScreen from "../../../components/AppScreen";
import EmptyState from "../../../components/EmptyState";
import EventCard from "../../../components/EventCard";
import FilterTabs from "../../../components/FilterTabs";
import LoadingView from "../../../components/LoadingView";
import { Colors, Radius, Spacing, Typography } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useData } from "../../../context/DataContext";
import { clubs, users } from "../../../data/mockData";
import { pastDate } from "../../../lib/format";

export default function ClubDetails() {
  const { id } = useLocalSearchParams();
  const {
    events,
    memberships,
    requestToJoin,
    cancelRequest,
    leaveClub,
    isLoading,
    error,
  } = useData();
  const { user } = useAuth();
  const clubId = Number(id);

  const [filter, setFilter] = useState("upcoming");

  let content;
  const foundClub = clubs.find((club) => {
    if (club.id === clubId) {
      return true;
    }
    return false;
  });

  if (isLoading) {
    return <LoadingView />;
  }
  if (error) {
    return (
      <AppScreen>
        <EmptyState message="Couldn't load club events." />
      </AppScreen>
    );
  }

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

    let filteredEvents = events.filter((event) => {
      if (event.clubId === foundClub.id) {
        if (filter === "upcoming") {
          return !pastDate(event.date);
        }
        if (filter === "past") {
          return pastDate(event.date);
        }
      }
      return false;
    });

    filteredEvents = filteredEvents.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      if (filter === "past") {
        return dateB - dateA;
      }
      return dateA - dateB;
    });

    const myMembership = memberships.find((membership) => {
      if (membership.userId === user.id && membership.clubId === foundClub.id) {
        return true;
      }
      return false;
    });

    let membershipStatus = "none";
    if (myMembership) {
      membershipStatus = myMembership.status;
    }

    async function handleRequest() {
      try {
        await requestToJoin(user.id, foundClub.id);
        ToastAndroid.show("Request sent", ToastAndroid.SHORT);
      } catch (e) {
        console.error(e);
        Alert.alert("Error", "Couldn't send your request.");
      }
    }

    async function handleCancelRequest() {
      try {
        await cancelRequest(user.id, foundClub.id);
        ToastAndroid.show("Request canceled", ToastAndroid.SHORT);
      } catch (e) {
        console.error(e);
        Alert.alert("Error", "Couldn't cancel your request.");
      }
    }

    function handleLeave() {
      Alert.alert("Leave club", `Leave ${foundClub.name}?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: async () => {
            try {
              await leaveClub(user.id, foundClub.id);
              ToastAndroid.show("You left the club", ToastAndroid.SHORT);
            } catch (e) {
              console.error(e);
              Alert.alert("Error", "Couldn't leave the club.");
            }
          },
        },
      ]);
    }

    let joinSection = null;
    if (user.role === "student") {
      if (membershipStatus === "pending") {
        joinSection = (
          <View style={styles.viewGapOfficer}>
            <View style={styles.statusRow}>
              <Ionicons
                name="time-outline"
                size={Spacing.iconSmall}
                color={Colors.pending}
              />
              <Text style={[styles.status, { color: Colors.pending }]}>
                Request pending
              </Text>
            </View>
            <AppButton
              text="Cancel request"
              onPress={handleCancelRequest}
              style={{ backgroundColor: Colors.danger }}
            />
          </View>
        );
      } else if (membershipStatus === "approved") {
        joinSection = (
          <View style={styles.viewGapOfficer}>
            <View style={styles.statusRow}>
              <Ionicons
                name="checkmark-circle"
                size={Spacing.iconSmall}
                color={Colors.success}
              />
              <Text style={[styles.status, { color: Colors.success }]}>
                Member
              </Text>
            </View>
            <AppButton
              text="Leave club"
              onPress={handleLeave}
              style={{ backgroundColor: Colors.danger }}
            />
          </View>
        );
      } else if (membershipStatus === "rejected") {
        joinSection = (
          <View style={styles.viewGapOfficer}>
            <View style={styles.statusRow}>
              <Ionicons
                name="close-circle"
                size={Spacing.iconSmall}
                color={Colors.danger}
              />
              <Text style={[styles.status, { color: Colors.danger }]}>
                Your last request was rejected
              </Text>
            </View>
            <AppButton text="Request again" onPress={handleRequest} />
          </View>
        );
      } else {
        joinSection = (
          <AppButton text="Request to join" onPress={handleRequest} />
        );
      }
    }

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
        {joinSection}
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

        <View style={styles.viewGap}>
          <Text style={styles.sectionHeading}>Events</Text>
          <FilterTabs
            options={[
              { key: "upcoming", label: "Upcoming" },
              { key: "past", label: "Past" },
            ]}
            selected={filter}
            onSelect={setFilter}
          />

          {filteredEvents.length === 0 && (
            <EmptyState
              message={
                filter === "upcoming"
                  ? "No upcoming events."
                  : "No past events."
              }
            />
          )}
          {filteredEvents.map((event) => {
            return (
              <EventCard
                key={event.id}
                event={event}
                clubName={foundClub.name}
                onPress={() => {
                  router.push({
                    pathname: "/event/[id]",
                    params: { id: event.id },
                  });
                }}
              />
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
  status: {
    fontSize: Typography.body,
    fontWeight: Typography.weightMedium,
  },
  statusRow: {
    flexDirection: "row",
    gap: Spacing.iconSpacing,
    alignItems: "center",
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
