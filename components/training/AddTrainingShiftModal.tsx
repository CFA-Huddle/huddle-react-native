import CalendarOutlineIcon from "@/assets/icons/calendar-outline.svg";
import { TrainingShift } from "@/components/training/TrainingShiftCard";
import BottomModal from "@/components/ui/BottomModal";
import Combobox from "@/components/ui/Combobox";
import { Apercu, Colors } from "@/constants/theme";
import { User } from "@/types/User";
import { formatShortDate } from "@/utils/string";
import { DateTimePicker } from "@expo/ui/community/datetime-picker";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { DeviceType, deviceType } from "expo-device";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import DatePicker from "react-native-date-picker";

const isDesktop = deviceType === DeviceType.DESKTOP;

export type TrainingShiftDraft = Omit<TrainingShift, "id">;

interface AddTrainingShiftModalProps {
  ref: React.RefObject<BottomSheetModal>;
  trainers: User[];
  onSubmit: (shift: TrainingShiftDraft) => void;
}

export default function AddTrainingShiftModal({
  ref,
  trainers,
  onSubmit,
}: AddTrainingShiftModalProps) {
  const [date, setDate] = useState(new Date());
  const [trainerName, setTrainerName] = useState("");
  const [open, setOpen] = useState(false);

  const trainerOptions = useMemo(
    () => trainers.map((user) => `${user.first_name} ${user.last_name}`),
    [trainers],
  );

  const selectedTrainer = trainers.find(
    (user) => `${user.first_name} ${user.last_name}` === trainerName.trim(),
  );

  const reset = () => {
    setDate(new Date());
    setTrainerName("");
    setOpen(false);
  };

  const handleSave = () => {
    if (!selectedTrainer) return;

    onSubmit({
      date,
      trainers: [
        {
          firstName: selectedTrainer.first_name,
          avatarUrl: selectedTrainer.avatar_url ?? undefined,
        },
      ],
    });
    ref.current?.dismiss();
    reset();
  };

  return (
    <BottomModal
      ref={ref}
      headerText="Add Training Shift"
      closeButtonText="Continue"
      onSave={handleSave}
      onClose={reset}
      dismissOnSave={false}
      saveDisabled={!selectedTrainer}
      handleSheetChanges={(index) => {
        if (index === -1) reset();
      }}
    >
      <View style={styles.content}>
        <View style={styles.dateField}>
          <Text style={styles.label}>Date</Text>
          {isDesktop ? (
            <View style={styles.dateInput}>
              <DateTimePicker
                value={date}
                mode="date"
                display="compact"
                accentColor={Colors.primary}
                themeVariant="light"
                onValueChange={(_, next) => setDate(next)}
                style={styles.datePicker}
              />
              <CalendarOutlineIcon
                width={22}
                height={22}
                color={Colors.secondary}
              />
            </View>
          ) : (
            <>
              <Pressable style={styles.dateInput} onPress={() => setOpen(true)}>
                <Text style={styles.dateText}>{formatShortDate(date)}</Text>
                <CalendarOutlineIcon
                  width={22}
                  height={22}
                  color={Colors.secondary}
                />
              </Pressable>
              <DatePicker
                modal
                mode="date"
                open={open}
                locale="en_US"
                date={date}
                theme="light"
                title="Select Date"
                buttonColor={Colors.primary}
                onConfirm={(next) => {
                  setOpen(false);
                  setDate(next);
                }}
                onCancel={() => setOpen(false)}
              />
            </>
          )}
        </View>
        <View style={styles.trainerField}>
          <Text style={styles.label}>Trainer</Text>
          <Combobox
            inBottomSheet
            allowCreate={false}
            options={trainerOptions}
            value={trainerName}
            onChange={setTrainerName}
            placeholder="Select trainer"
            emptyText="No trainers found"
          />
        </View>
      </View>
    </BottomModal>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    alignSelf: "stretch",
    overflow: "visible",
    zIndex: 1,
  },
  dateField: {
    marginVertical: 16,
    width: "100%",
  },
  label: {
    fontSize: 16,
    fontFamily: Apercu.regular,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    backgroundColor: Colors.card,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: isDesktop ? 12 : 16,
    paddingRight: 16,
    minHeight: 51,
    gap: 8,
  },
  datePicker: {
    flex: 1,
    height: 34,
  },
  dateText: {
    flex: 1,
    fontSize: 16,
    fontFamily: Apercu.regular,
    color: Colors.textPrimary,
  },
  trainerField: {
    width: "100%",
    zIndex: 20,
  },
});
