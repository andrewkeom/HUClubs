import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import AppScreen from "../../../components/AppScreen";
import ClubCard from "../../../components/ClubCard";
import FilterTabs from "../../../components/FilterTabs";
import { Spacing } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useData } from "../../../context/DataContext";
import { categories, clubs } from "../../../data/mockData";

export default function Clubs() {
  function openClub(id) {
    router.push({ pathname: "/club/[id]", params: { id } });
  }

  const { memberships } = useData();
  const { user } = useAuth();

  const [filter, setFilter] = useState("all");

  let options = [
    { key: "all", label: "All" },
    ...categories.map((category) => {
      return { key: category, label: category };
    }),
  ];

  if (user.role === "student") {
    options.push({ key: "myClubs", label: "My Clubs" });
  }

  function filterClubs() {
    const filteredClubs = clubs.filter((club) => {
      if (filter === "all") {
        return true;
      }
      if (filter === club.category) {
        return true;
      }
      if (filter === "myClubs") {
        return memberships.some((membership) => {
          if (
            membership.userId === user.id &&
            membership.clubId === club.id &&
            membership.status === "approved"
          ) {
            return true;
          }
          return false;
        });
      }
    });
    return filteredClubs;
  }

  let visibleClubs = filterClubs();

  return (
    <AppScreen>
      <View style={styles.filterView}>
        <FilterTabs options={options} selected={filter} onSelect={setFilter} />
      </View>
      {visibleClubs.map((c) => {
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

const styles = StyleSheet.create({
  filterView: {
    marginBottom: Spacing.extraSmall,
  },
});
