import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import SearchIcon from "@/assets/icons/search.svg";
import ProfileCard from "@/components/settings/ProfileCardThin";
import ErrorModal from "@/components/shared/ErrorModal";
import RouteHeading from "@/components/shared/RouteHeading";
import Button from "@/components/ui/Button";
import SearchBar from "@/components/ui/SearchBar";
import Spinner from "@/components/ui/Spinner";
import { Colors, TextStyles } from "@/constants/theme";
import { useLocationUsers } from "@/hooks/useLocationUsers";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TeamTraining = () => {
  const insets = useSafeAreaInsets();

  const [dismissedError, setDismissedError] = useState<Error | null>(null);
  const [search, setSearch] = useState("");
  const { data: locationUsers, error, isRefetching, isLoading, refetch } = useLocationUsers();

  const filteredLocationUsers = useMemo(() => {
    const activeFilter = locationUsers?.filter((user) => user.is_active && user.is_confirmed);
    const searchFilter = activeFilter?.filter((user) =>
      user.first_name.toLowerCase().includes(search.toLowerCase()) ||
      user.last_name.toLowerCase().includes(search.toLowerCase())
    ).sort((a, b) => a.first_name.localeCompare(b.first_name));
    return searchFilter;
  }, [locationUsers, search]);

  const handleBackButton = () => {
    router.back();
  };

  const listHeader = (
    <>
      <View style={styles.headerButtons}>
        <Button
          text="Back"
          onPress={handleBackButton}
          style={styles.backButton}
          contentStyle={styles.backButtonContent}
          variant="transparent"
          iconLeft={ChevronLeftIcon}
        />
      </View>
      <RouteHeading>Team Training</RouteHeading>
      <SearchBar
        placeholder="Search all team members..."
        value={search}
        onChangeText={setSearch}
        containerStyle={styles.searchBar}
      />
    </>
  );

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      <ErrorModal
        errorCode={error?.message ?? ""}
        visible={!!error && error !== dismissedError}
        onClose={() => setDismissedError(error)}
        subtitle="We're having some trouble loading this content. Please try again later."
      />
      <Spinner isVisible={isLoading} />
      <FlatList
        style={styles.list}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top,
          },
        ]}
        data={filteredLocationUsers}
        keyExtractor={(item) => item.id.toString()}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            progressViewOffset={insets.top}
            refreshing={isRefetching && !isLoading}
            onRefresh={() => {
              void refetch();
            }}
            colors={[Colors.muted]}
            tintColor={Colors.muted}
          />
        }
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
        ListFooterComponent={() => <View style={{ height: 40 }} />}
        ListEmptyComponent={
          <View style={styles.noResultsContainer}>
            <SearchIcon width={48} height={48} color={Colors.secondary} />
            <Text style={styles.noResultsText}>
              {search.trim().length > 0
                ? `No Results for "${search}"`
                : "No Results"}
            </Text>
          </View>
        }
        ListHeaderComponent={listHeader}
        renderItem={({ item, index }) => (
          <TouchableOpacity onPress={() => router.navigate(`/training/team-training/${item.id}`)} activeOpacity={0.6}>
            <ProfileCard
            name={item.first_name + " " + item.last_name}
            isYourself={false}
            avatarUrl={item.avatar_url ?? undefined}
            progress={Math.abs(100 * Math.sin(5 * index + Math.PI / 2))}
          />
          </TouchableOpacity>
          )}
        />
    </KeyboardAvoidingView>
  );
};

export default TeamTraining;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionHeader: {
    marginBottom: 16,
    marginTop: 16,
  },
  sectionFooter: {
    marginBottom: 10,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  noResultsText: {
    fontFamily: TextStyles.subHeading.fontFamily,
    fontSize: TextStyles.subHeading.fontSize,
    color: Colors.secondary,
    textAlign: "center",
  },
  headerButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  backButton: {
    marginTop: 30,
    alignSelf: "flex-start",
  },
  backButtonContent: {
    paddingLeft: 0,
  },
  createButton: {
    marginBottom: 20,
  },
  searchBar: {
    marginBottom: 20,
  },
});
