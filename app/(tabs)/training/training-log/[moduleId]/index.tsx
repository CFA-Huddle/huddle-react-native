import CheckListIcon from "@/assets/icons/checklist.svg";
import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import ErrorModal from "@/components/shared/ErrorModal";
import RouteHeading from "@/components/shared/RouteHeading";
import ChecklistTaskItem from "@/components/training/ChecklistTaskItem";
import TrainingShiftCard, {
  TrainingShift,
} from "@/components/training/TrainingShiftCard";
import Button from "@/components/ui/Button";
import ProgressIndicator from "@/components/ui/ProgressIndicator";
import ScrollFade from "@/components/ui/ScrollFade";
import { Colors, TextStyles } from "@/constants/theme";
import { useAuthContext } from "@/context/AuthContext";
import { useLocationUsers } from "@/hooks/useLocationUsers";
import { useModule } from "@/hooks/useModules";
import {
  getMockCompletedTaskIds,
  getMockTrainingProgress,
  MOCK_SHIFT_DATES,
} from "@/utils/trainingLog";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Circle } from "react-native-animated-spinkit";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TrainingLogModule = () => {
  const insets = useSafeAreaInsets();
  const { moduleId } = useLocalSearchParams<{ moduleId: string }>();
  const { data: module, error, isLoading } = useModule(moduleId);
  const { data: locationUsers } = useLocationUsers();
  const { user: authUser } = useAuthContext();
  const [dismissedError, setDismissedError] = useState<Error | null>(null);

  const tasks = module?.tasks ?? [];
  const progress = getMockTrainingProgress(moduleId ?? "");
  const completedTaskIds = useMemo(
    () => getMockCompletedTaskIds(tasks.map((task) => task.id), moduleId ?? ""),
    [tasks, moduleId],
  );

  const shifts = useMemo(() => {
    const trainers = (locationUsers ?? []).filter(
      (user) => user.id !== authUser?.sub,
    );
    return MOCK_SHIFT_DATES.map((date, index) => {
      const assigned =
        index === 0 ? trainers.slice(0, 2) : trainers.slice(1, 3);
      const shiftTrainers = (
        assigned.length > 0 ? assigned : trainers.slice(0, 1)
      ).map((user) => ({
        firstName: user.first_name,
        avatarUrl: user.avatar_url ?? undefined,
      }));

      return {
        id: `mock-shift-${index}`,
        date,
        trainers:
          shiftTrainers.length > 0
            ? shiftTrainers
            : [{ firstName: "Trainer" }],
      } satisfies TrainingShift;
    });
  }, [locationUsers, authUser?.sub]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ErrorModal
        errorCode={error?.message ?? ""}
        visible={!!error && error !== dismissedError}
        onClose={() => setDismissedError(error)}
        subtitle="We're having some trouble loading this module. Please try again later."
      />
      <View style={styles.header}>
        <Button
          text="Back"
          onPress={() => router.back()}
          style={styles.backButton}
          contentStyle={styles.backButtonContent}
          variant="transparent"
          iconLeft={ChevronLeftIcon}
        />
        <RouteHeading style={styles.heading}>
          {module?.name ?? "Module"}
        </RouteHeading>
        <ProgressIndicator progress={progress} variant="status" />
      </View>
      {isLoading && !module ? (
        <View style={styles.loadingContainer}>
          <Circle size={64} color={Colors.primary} />
        </View>
      ) : (
        <ScrollFade color={Colors.background} height={16}>
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
          >
            <Text style={[styles.sectionHeader, TextStyles.largeLabel]}>
              Training Shifts
            </Text>
            <View style={styles.sectionList}>
              {shifts.map((shift) => (
                <TrainingShiftCard
                  key={shift.id}
                  shift={shift}
                  hint="Tap to see feedback"
                  onPress={() =>
                    router.navigate({
                      pathname: "/training/training-log/[moduleId]/[shiftId]",
                      params: {
                        moduleId,
                        shiftId: shift.id,
                        date: shift.date.toISOString(),
                        trainers: JSON.stringify(shift.trainers),
                      },
                    })
                  }
                />
              ))}
            </View>
            <Text style={[styles.sectionHeader, TextStyles.largeLabel]}>
              Checklist
            </Text>
            {tasks.length === 0 ? (
              <View style={styles.noResultsContainer}>
                <CheckListIcon
                  width={48}
                  height={48}
                  color={Colors.secondary}
                />
                <Text style={styles.noResultsText}>
                  This module has no items
                </Text>
              </View>
            ) : (
              <View style={styles.sectionList}>
                {tasks.map((task) => (
                  <ChecklistTaskItem
                    key={task.id}
                    item={task}
                    completed={completedTaskIds.includes(task.id)}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        </ScrollFade>
      )}
    </View>
  );
};

export default TrainingLogModule;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
  },
  heading: {
    marginBottom: 8,
  },
  backButton: {
    marginTop: 30,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  backButtonContent: {
    paddingLeft: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    flex: 1,
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: 40,
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  sectionHeader: {
    marginBottom: 16,
    marginTop: 16,
  },
  sectionList: {
    gap: 10,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    paddingVertical: 24,
  },
  noResultsText: {
    fontFamily: TextStyles.subHeading.fontFamily,
    fontSize: TextStyles.subHeading.fontSize,
    color: Colors.secondary,
    textAlign: "center",
  },
});
