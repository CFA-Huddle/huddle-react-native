import ChecklistIcon from "@/assets/icons/checklist.svg";
import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import ErrorModal from "@/components/shared/ErrorModal";
import RouteHeading from "@/components/shared/RouteHeading";
import { ModuleItem } from "@/components/training/Module";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import { Colors, TextStyles } from "@/constants/theme";
import { useModules } from "@/hooks/useModules";
import { getMockTrainingProgress } from "@/utils/trainingLog";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TrainingLog = () => {
  const insets = useSafeAreaInsets();
  const {
    data: modules,
    error,
    refetch,
    isRefetching,
    isLoading,
  } = useModules();
  const [dismissedError, setDismissedError] = useState<Error | null>(null);

  const sortedModules = useMemo(
    () =>
      [...(modules ?? [])].sort(
        (a, b) =>
          a.group_name.localeCompare(b.group_name) ||
          a.name.localeCompare(b.name),
      ),
    [modules],
  );

  const listHeader = (
    <>
      <View style={styles.headerButtons}>
        <Button
          text="Back"
          onPress={() => router.back()}
          style={styles.backButton}
          contentStyle={styles.backButtonContent}
          variant="transparent"
          iconLeft={ChevronLeftIcon}
        />
      </View>
      <RouteHeading>Your Training Log</RouteHeading>
    </>
  );

  return (
    <View style={styles.container}>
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
        data={sortedModules}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl
            progressViewOffset={insets.top}
            refreshing={isRefetching && !isLoading}
            onRefresh={refetch}
            colors={[Colors.muted]}
            tintColor={Colors.muted}
          />
        }
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        ListFooterComponent={() => <View style={{ height: 40 }} />}
        ListEmptyComponent={
          <View style={styles.noResultsContainer}>
            <ChecklistIcon width={48} height={48} color={Colors.secondary} />
            <Text style={styles.noResultsText}>No Modules Assigned</Text>
          </View>
        }
        ListHeaderComponent={listHeader}
        renderItem={({ item }) => (
          <ModuleItem
            module={item}
            progress={getMockTrainingProgress(item.id)}
            onPress={() =>
              router.navigate(`/training/training-log/${item.id}`)
            }
          />
        )}
      />
    </View>
  );
};

export default TrainingLog;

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
});
