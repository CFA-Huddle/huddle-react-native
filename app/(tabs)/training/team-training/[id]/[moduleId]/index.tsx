import CheckListIcon from "@/assets/icons/checklist.svg";
import ChevronLeftIcon from "@/assets/icons/chevron-left.svg";
import PlusIcon from "@/assets/icons/plus.svg";
import ErrorModal from "@/components/shared/ErrorModal";
import RouteHeading from "@/components/shared/RouteHeading";
import AddTrainingShiftModal from "@/components/training/AddTrainingShiftModal";
import ChecklistTaskItem from "@/components/training/ChecklistTaskItem";
import TrainingShiftCard, {
  TrainingShift,
} from "@/components/training/TrainingShiftCard";
import Button from "@/components/ui/Button";
import ProgressIndicator from "@/components/ui/ProgressIndicator";
import ScrollFade from "@/components/ui/ScrollFade";
import { Colors, TextStyles } from "@/constants/theme";
import { useLocationUsers } from "@/hooks/useLocationUsers";
import { useModule } from "@/hooks/useModules";
import { Task } from "@/types/Modules";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Circle } from "react-native-animated-spinkit";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const MOCK_SHIFT_DATES = [new Date(2026, 1, 21), new Date(2026, 1, 18)];

const TeamMemberModule = () => {
  const insets = useSafeAreaInsets();
  const { id, moduleId } = useLocalSearchParams<{
    id: string;
    moduleId: string;
  }>();
  const { data: module, error, isLoading } = useModule(moduleId);
  const { data: locationUsers } = useLocationUsers();
  const addShiftRef = useRef<BottomSheetModal>(null);
  const [dismissedError, setDismissedError] = useState<Error | null>(null);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);
  const [addedShifts, setAddedShifts] = useState<TrainingShift[]>([]);

  const tasks = module?.tasks ?? [];

  const mockShifts = useMemo(() => {
    const trainers = (locationUsers ?? []).filter((user) => user.id !== id);
    return MOCK_SHIFT_DATES.map((date, index) => {
      const primary = trainers[index] ?? locationUsers?.[index];
      const shiftTrainers = [primary]
        .filter((user): user is NonNullable<typeof user> => !!user)
        .map((user) => ({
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
  }, [locationUsers, id]);

  const shifts = [...addedShifts, ...mockShifts];

  const progress = useMemo(() => {
    if (tasks.length === 0) return 0;
    const completedCount = tasks.filter((task) =>
      completedTaskIds.includes(task.id),
    ).length;
    return (completedCount / tasks.length) * 100;
  }, [tasks, completedTaskIds]);

  const handleBackButton = () => {
    router.back();
  };

  const handleToggleTask = (task: Task) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCompletedTaskIds((current) =>
      current.includes(task.id)
        ? current.filter((taskId) => taskId !== task.id)
        : [...current, task.id],
    );
  };

  const handleAddTrainingShift = (shift: Omit<TrainingShift, "id">) => {
    setAddedShifts((current) => [
      {
        id: `shift-${Date.now()}`,
        ...shift,
      },
      ...current,
    ]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ErrorModal
        errorCode={error?.message ?? ""}
        visible={!!error && error !== dismissedError}
        onClose={() => setDismissedError(error)}
        subtitle="We're having some trouble loading this module. Please try again later."
      />
      <AddTrainingShiftModal
        ref={addShiftRef as React.RefObject<BottomSheetModal>}
        trainers={locationUsers ?? []}
        onSubmit={handleAddTrainingShift}
      />
      <View style={styles.header}>
        <Button
          text="Back"
          onPress={handleBackButton}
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
                  onPress={() =>
                    router.navigate({
                      pathname:
                        "/training/team-training/[id]/[moduleId]/[shiftId]",
                      params: {
                        id,
                        moduleId,
                        shiftId: shift.id,
                        date: shift.date.toISOString(),
                        trainers: JSON.stringify(shift.trainers),
                      },
                    })
                  }
                />
              ))}
              <Button
                variant="secondary"
                text="Add Training Shift"
                onPress={() => addShiftRef.current?.present()}
                iconLeft={PlusIcon}
                style={styles.addShiftButton}
              />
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
                    onToggle={() => handleToggleTask(task)}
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

export default TeamMemberModule;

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
  addShiftButton: {
    alignSelf: "stretch",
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
