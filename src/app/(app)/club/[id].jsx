import { router, Stack, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import AppScreen from "../../../components/AppScreen";
import EmptyState from "../../../components/EmptyState";
import { clubs } from "../../../data/mockData";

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
    content = (
      <View>
        <Text>{foundClub.name}</Text>
      </View>
    );
  }

  return (
    <AppScreen>
      <Stack.Screen options={{ title: "Club details" }} />
      {content}
    </AppScreen>
  );
}
