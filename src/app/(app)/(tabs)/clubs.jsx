import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import AppScreen from "../../../components/AppScreen";
import AppTextInput from "../../../components/AppTextInput";
import ClubCard from "../../../components/ClubCard";
import EmptyState from "../../../components/EmptyState";
import FilterTabs from "../../../components/FilterTabs";
import LoadingView from "../../../components/LoadingView";
import { Spacing } from "../../../constants/theme";
import { useAuth } from "../../../context/AuthContext";
import { useData } from "../../../context/DataContext";

export default function Clubs() {
  const { clubs, myMemberships, isLoading, error, refresh } = useData();
  const { user } = useAuth();

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await refresh();
    } catch (e) {
      Alert.alert("Error", e.message);
    } finally {
      setRefreshing(false);
    }
  }

  const categories = [];
  clubs.forEach((club) => {
    if (!categories.includes(club.category)) {
      categories.push(club.category);
    }
  });

  let options = [
    { key: "all", label: "All" },
    ...categories.map((category) => {
      return { key: category, label: category };
    }),
  ];

  if (isLoading) {
    return <LoadingView />;
  }
  if (error) {
    return (
      <AppScreen>
        <EmptyState
          message="Couldn't load clubs. Check that the server is running."
          buttonText="Try again"
          onPress={handleRefresh}
        />
      </AppScreen>
    );
  }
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
        return myMemberships.some((membership) => {
          if (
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

  const visibleClubs = filterClubs();
  const searchText = search.trim().toLowerCase();
  let searchResult = visibleClubs.filter((club) => {
    if (!searchText) {
      return true;
    }
    return (
      club.name.toLowerCase().includes(searchText) ||
      club.category.toLowerCase().includes(searchText) ||
      club.meetingPlace.toLowerCase().includes(searchText)
    );
  });

  let content;
  if (searchResult.length === 0 && searchText) {
    content = (
      <EmptyState
        onPress={() => {
          setSearch("");
        }}
        buttonText="Clear search"
        message={"No clubs match '" + searchText + "'."}
      />
    );
  } else if (searchResult.length === 0 && !searchText && filter === "myClubs") {
    content = (
      <EmptyState
        onPress={() => {
          setFilter("all");
        }}
        buttonText="Set all"
        message="You haven't joined any clubs yet."
      />
    );
  } else if (searchResult.length === 0 && !searchText) {
    content = <EmptyState message="No clubs in this category." />;
  } else {
    content = searchResult.map((c) => {
      return (
        <ClubCard
          key={c.id}
          club={c}
          onPress={() => {
            openClub(c.id);
          }}
          isOwnClub={user.role === "officer" && user.clubId === c.id}
        />
      );
    });
  }

  function openClub(id) {
    router.push({ pathname: "/club/[id]", params: { id } });
  }

  return (
    <AppScreen refreshing={refreshing} onRefresh={handleRefresh}>
      <View style={styles.filterView}>
        <AppTextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name, category or place"
        />
        <FilterTabs options={options} selected={filter} onSelect={setFilter} />
      </View>
      {content}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  filterView: {
    marginBottom: Spacing.extraSmall,
    gap: Spacing.extraSmall,
  },
});
