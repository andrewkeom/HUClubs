import { router } from "expo-router";
import AppScreen from "../../../components/AppScreen";
import ClubCard from "../../../components/ClubCard";
import { clubs } from "../../../data/mockData";

export default function Clubs() {
  function openClub(id) {
    router.push({ pathname: "/club/[id]", params: { id } });
  }

  return (
    <AppScreen>
      {clubs.map((c) => {
        return (
          <ClubCard
            key={c.id}
            club={c}
            onPress={() => {
              openClub(c.id);
            }}
          />
        );
      })}
    </AppScreen>
  );
}
