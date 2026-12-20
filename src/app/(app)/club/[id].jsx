import Ionicons from "@react-native-vector-icons/ionicons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, ToastAndroid, View } from "react-native";
import AppButton from "../../../components/AppButton";
import AppScreen from "../../../components/AppScreen";
import EmptyState from "../../../components/EmptyState";
import EventCard from "../../../components/EventCard";
import FilterTabs from "../../../components/FilterTabs";
import LoadingView from "../../../components/LoadingView";
import PersonRow from "../../../components/PersonRow";
import { Colors, Radius, Spacing, Typography } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useData } from "../../../context/DataContext";
import { formatEventDate, pastDate } from "../../../lib/format";

export default function ClubDetails() {
  const { id } = useLocalSearchParams();
  const {
    events,
    clubs,
    findMyMembership,
    requestToJoin,
    cancelRequest,
    leaveClub,
    setRequestStatus,
    removeMember,
    loadClub,
    refresh,
    isLoading,
    error,
  } = useData();
  const { user } = useAuth();
  const clubId = Number(id);

  const [filter, setFilter] = useState("upcoming");
  const [clubDetails, setClubDetails] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const isOwnClub = user.role === "officer" && user.clubId === clubId;

  useEffect(() => {
    if (!isOwnClub) {
      return;
    }

    async function loadOfficerDetails() {
      try {
        const details = await loadClub(clubId);
        setClubDetails(details);
      } catch (e) {
        console.error(e);
        Alert.alert("Couldn't load the club members", e.message);
      }
    }

    loadOfficerDetails();
  }, [isOwnClub, clubId, loadClub, reloadCount]);

  async function handleRefresh() {
    setIsRefreshing(true);
    try {
      await refresh();
      setReloadCount(reloadCount + 1);
    } catch (e) {
      Alert.alert("Couldn't refresh", e.message);
    } finally {
      setIsRefreshing(false);
    }
  }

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
    const clubOfficers = foundClub.officers;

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

    const myMembership = findMyMembership(foundClub.id);

    let membershipStatus = "none";
    if (myMembership) {
      membershipStatus = myMembership.status;
    }

    async function handleRequest() {
      try {
        await requestToJoin(foundClub.id);
        ToastAndroid.show("Request sent", ToastAndroid.SHORT);
      } catch (e) {
        console.error(e);
        Alert.alert("Couldn't send your request", e.message);
      }
    }

    async function handleCancelRequest() {
      try {
        await cancelRequest(foundClub.id);
        ToastAndroid.show("Request canceled", ToastAndroid.SHORT);
      } catch (e) {
        console.error(e);
        Alert.alert("Couldn't cancel your request", e.message);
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
              await leaveClub(foundClub.id);
              ToastAndroid.show("You left the club", ToastAndroid.SHORT);
            } catch (e) {
              console.error(e);
              Alert.alert("Couldn't leave the club", e.message);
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

    let pendingRequests = [];
    let approvedMembers = [];
    if (clubDetails) {
      pendingRequests = clubDetails.pendingRequests;
      approvedMembers = clubDetails.members;
    }

    function withoutMembership(list, membershipId) {
      return list.filter((m) => {
        if (m.id !== membershipId) {
          return true;
        }
        return false;
      });
    }

    async function handleRequestStatus(membership, status) {
      try {
        await setRequestStatus(membership.id, status);

        const newPending = withoutMembership(pendingRequests, membership.id);
        let newMembers = approvedMembers;
        if (status === "approved") {
          newMembers = [...approvedMembers, { ...membership, status: status }];
        }
        setClubDetails({
          ...clubDetails,
          pendingRequests: newPending,
          members: newMembers,
        });

        ToastAndroid.show(
          status === "approved" ? "Request approved" : "Request rejected",
          ToastAndroid.SHORT,
        );
      } catch (e) {
        console.error(e);
        Alert.alert("Couldn't update the request", e.message);
      }
    }

    function handleRemoveMember(membership, student) {
      Alert.alert("Remove member", `Remove ${student.name} from the club?`, [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeMember(membership.id);
              setClubDetails({
                ...clubDetails,
                members: withoutMembership(approvedMembers, membership.id),
              });
              ToastAndroid.show("Member removed", ToastAndroid.SHORT);
            } catch (e) {
              console.error(e);
              Alert.alert("Couldn't remove the member", e.message);
            }
          },
        },
      ]);
    }

    let officerSection = null;
    if (isOwnClub) {
      officerSection = (
        <View style={styles.viewGap}>
          <View style={styles.viewGapOfficer}>
            <Text style={styles.sectionHeading}>
              Pending requests: {pendingRequests.length}
            </Text>
            {pendingRequests.length === 0 && (
              <Text style={styles.emptyText}>No pending requests</Text>
            )}
            {pendingRequests.map((membership) => {
              const student = membership.user;
              return (
                <PersonRow
                  key={membership.id}
                  name={student.name}
                  subtitle={`Requested ${formatEventDate(membership.requestedAt)}`}
                  actions={[
                    {
                      label: "Approve",
                      color: Colors.success,
                      onPress: () => {
                        handleRequestStatus(membership, "approved");
                      },
                    },
                    {
                      label: "Reject",
                      color: Colors.danger,
                      onPress: () => {
                        handleRequestStatus(membership, "rejected");
                      },
                    },
                  ]}
                />
              );
            })}
          </View>

          <View style={styles.viewGapOfficer}>
            <Text style={styles.sectionHeading}>
              Members: {approvedMembers.length}
            </Text>
            {approvedMembers.length === 0 && (
              <Text style={styles.emptyText}>No members yet</Text>
            )}
            {approvedMembers.map((membership) => {
              const student = membership.user;
              return (
                <PersonRow
                  key={membership.id}
                  name={student.name}
                  subtitle={student.email}
                  actions={[
                    {
                      label: "Remove",
                      color: Colors.danger,
                      onPress: () => {
                        handleRemoveMember(membership, student);
                      },
                    },
                  ]}
                />
              );
            })}
          </View>
        </View>
      );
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
              <PersonRow
                key={clubOfficer.id}
                name={clubOfficer.name}
                subtitle={clubOfficer.position}
              />
            );
          })}
        </View>
        {officerSection}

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
    <AppScreen refreshing={isRefreshing} onRefresh={handleRefresh}>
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
  emptyText: {
    color: Colors.mutedText,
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
