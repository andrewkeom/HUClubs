import Ionicons from "@react-native-vector-icons/ionicons";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, ToastAndroid, View } from "react-native";
import AppButton from "../../../components/AppButton";
import AppScreen from "../../../components/AppScreen";
import EmptyState from "../../../components/EmptyState";
import { Colors, Spacing, Typography } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useData } from "../../../context/DataContext";
import { formatEventDate, pastDate } from "../../../lib/format";

export default function EventDetails() {
  const { id } = useLocalSearchParams();
  const eventId = Number(id);
  const { events, deleteEvent, register, cancelRegistration, loadEvent } =
    useData();
  const { user } = useAuth();

  const [registeredStudents, setRegisteredStudents] = useState([]);
  const [isBusy, setIsBusy] = useState(false);

  let content;
  const foundEvent = events.find((event) => {
    if (event.id === eventId) {
      return true;
    }
    return false;
  });

  const isOwnClubOfficer =
    foundEvent !== undefined &&
    user.role === "officer" &&
    user.clubId === foundEvent.clubId;
  const registrationCount = foundEvent ? foundEvent._count.registrations : 0;

  useEffect(() => {
    if (!isOwnClubOfficer) {
      return;
    }

    async function loadRegistrants() {
      try {
        const details = await loadEvent(eventId);
        const students = details.registrations.map((registration) => {
          return registration.user;
        });
        setRegisteredStudents(students);
      } catch (e) {
        console.error(e);
      }
    }

    loadRegistrants();
  }, [eventId, isOwnClubOfficer, registrationCount, loadEvent]);

  function openEventForm() {
    router.push({ pathname: "/event-form", params: { id } });
  }

  if (!foundEvent) {
    content = (
      <EmptyState
        onPress={() => {
          router.back();
        }}
        buttonText="Back to events"
        message="Event not found"
      />
    );
  } else {
    const isPastEvent = pastDate(foundEvent.date);

    const isRegistered = foundEvent.isRegistered;

    async function handleRegister() {
      setIsBusy(true);
      try {
        if (isRegistered) {
          await cancelRegistration(foundEvent.id);
          ToastAndroid.show("Registration canceled", ToastAndroid.SHORT);
        } else {
          await register(foundEvent.id);
          ToastAndroid.show("You're registered!", ToastAndroid.SHORT);
        }
      } catch (e) {
        console.error(e);
        Alert.alert("Error", e.message);
      } finally {
        setIsBusy(false);
      }
    }

    content = (
      <View style={styles.view}>
        <Text style={styles.title}>{foundEvent.title}</Text>
        <Text style={styles.sectionHeading}>
          {foundEvent.club.name}
        </Text>
        <View style={styles.infoRow}>
          <Ionicons
            name="calendar-number-outline"
            size={Spacing.iconSmall}
            color={Colors.accent}
          />
          <Text style={styles.infoText}>
            {formatEventDate(foundEvent.date)}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons
            name="location-outline"
            size={Spacing.iconSmall}
            color={Colors.accent}
          />
          <Text style={styles.infoText}>{foundEvent.location}</Text>
        </View>
        <Text style={styles.description}>{foundEvent.description}</Text>
        {isOwnClubOfficer && (
          <View style={styles.view}>
            <View>
              <Text style={styles.sectionHeading}>
                Registered students: {registrationCount}
              </Text>
              {registeredStudents.map((student) => {
                return (
                  <Text key={student.id} style={styles.infoText}>
                    {student.name}
                  </Text>
                );
              })}
              {registeredStudents.length === 0 && (
                <Text style={styles.infoText}>No one has registered yet</Text>
              )}
            </View>
            <View style={styles.viewRow}>
              <AppButton
                style={{ backgroundColor: Colors.danger }}
                onPress={() => {
                  Alert.alert("Delete event", "This can't be undone", [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: async () => {
                        try {
                          await deleteEvent(foundEvent.id);
                          ToastAndroid.show(
                            "Event deleted",
                            ToastAndroid.SHORT,
                          );
                          router.back();
                        } catch (e) {
                          console.error(e);
                          Alert.alert("Error", e.message);
                        }
                      },
                    },
                  ]);
                }}
                text="Delete event"
              />
              <AppButton
                onPress={() => {
                  openEventForm();
                }}
                text="Edit event"
              />
            </View>
          </View>
        )}
        {user.role === "student" &&
          (isPastEvent ? (
            <Text style={styles.infoText}>This is a past event</Text>
          ) : (
            <AppButton
              text={isRegistered ? "Cancel registration" : "Register"}
              onPress={handleRegister}
              disabled={isBusy}
              style={isRegistered ? { backgroundColor: Colors.danger } : null}
            />
          ))}
      </View>
    );
  }

  return (
    <AppScreen>
      <Stack.Screen options={{ title: "Event details" }} />
      {content}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  view: {
    gap: Spacing.small,
  },
  viewRow: {
    flexDirection: "row",
    gap: Spacing.extraSmall,
  },
  title: {
    fontSize: Typography.title,
    fontWeight: Typography.weightStrong,
    color: Colors.text,
  },
  sectionHeading: {
    fontSize: Typography.heading2,
    fontWeight: Typography.weightMedium,
    color: Colors.primary,
  },
  infoText: {
    fontSize: Typography.body,
    fontWeight: Typography.weightRegular,
    color: Colors.mutedText,
  },
  description: {
    fontSize: Typography.body,
    fontWeight: Typography.weightRegular,
    color: Colors.text,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.iconSpacing,
  },
});
